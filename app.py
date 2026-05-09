import os
from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

# Initialize Flask App
app = Flask(__name__)
app.config['SECRET_KEY'] = 'your_secret_key_here'  # Change in production
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///taskmanager.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize Extensions
db = SQLAlchemy(app)
login_manager = LoginManager(app)
login_manager.login_view = 'login'
with app.app_context():
    db.create_all()
    
# --- Database Models ---

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(150), nullable=False)
    role = db.Column(db.String(50), nullable=False, default='member')  # 'admin' or 'member'
    
    tasks = db.relationship('Task', backref='assignee', lazy=True)

class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    created_by_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    
    tasks = db.relationship('Task', backref='project', lazy=True, cascade="all, delete-orphan")

class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(50), default='Pending')  # 'Pending', 'In Progress', 'Completed'
    due_date = db.Column(db.String(50), nullable=True)
    
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False)
    assignee_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# --- Routes ---

@app.route('/')
def index():
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))
    return render_template('index.html')

# Authentication Routes
@app.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))
        
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        user = User.query.filter_by(username=username).first()
        
        if user and check_password_hash(user.password_hash, password):
            login_user(user)
            return redirect(url_for('dashboard'))
        else:
            flash('Login unsuccessful. Please check username and password.', 'error')
            
    return render_template('login.html')

@app.route('/signup', methods=['GET', 'POST'])
def signup():
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))
        
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        role = request.form.get('role', 'member')
        
        # Check if user exists
        user = User.query.filter_by(username=username).first()
        if user:
            flash('Username already exists.', 'error')
            return redirect(url_for('signup'))
            
        hashed_password = generate_password_hash(password, method='pbkdf2:sha256')
        new_user = User(username=username, password_hash=hashed_password, role=role)
        db.session.add(new_user)
        db.session.commit()
        
        login_user(new_user)
        return redirect(url_for('dashboard'))
        
    return render_template('signup.html')

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('index'))

# Dashboard
@app.route('/dashboard')
@login_required
def dashboard():
    # If admin, show all stats. If member, show only their stats
    if current_user.role == 'admin':
        total_tasks = Task.query.count()
        completed_tasks = Task.query.filter_by(status='Completed').count()
        pending_tasks = Task.query.filter(Task.status != 'Completed').count()
        recent_projects = Project.query.order_by(Project.created_at.desc()).limit(5).all()
    else:
        total_tasks = Task.query.filter_by(assignee_id=current_user.id).count()
        completed_tasks = Task.query.filter_by(assignee_id=current_user.id, status='Completed').count()
        pending_tasks = Task.query.filter_by(assignee_id=current_user.id).filter(Task.status != 'Completed').count()
        recent_projects = []
        
    return render_template('dashboard.html', 
                           total_tasks=total_tasks, 
                           completed_tasks=completed_tasks, 
                           pending_tasks=pending_tasks,
                           recent_projects=recent_projects)

# Projects
@app.route('/projects', methods=['GET', 'POST'])
@login_required
def projects():
    if request.method == 'POST':
        if current_user.role != 'admin':
            flash('Only admins can create projects.', 'error')
            return redirect(url_for('projects'))
            
        name = request.form.get('name')
        description = request.form.get('description')
        
        new_project = Project(name=name, description=description, created_by_id=current_user.id)
        db.session.add(new_project)
        db.session.commit()
        flash('Project created successfully!', 'success')
        return redirect(url_for('projects'))
        
    all_projects = Project.query.all()
    return render_template('projects.html', projects=all_projects)

@app.route('/projects/<int:project_id>', methods=['GET', 'POST'])
@login_required
def project_detail(project_id):
    project = Project.query.get_or_404(project_id)
    users = User.query.filter_by(role='member').all()
    
    if request.method == 'POST':
        if current_user.role != 'admin':
            flash('Only admins can add tasks.', 'error')
            return redirect(url_for('project_detail', project_id=project.id))
            
        title = request.form.get('title')
        description = request.form.get('description')
        assignee_id = request.form.get('assignee_id')
        due_date = request.form.get('due_date')
        
        new_task = Task(title=title, description=description, 
                        project_id=project.id, assignee_id=assignee_id, due_date=due_date)
        db.session.add(new_task)
        db.session.commit()
        flash('Task added successfully!', 'success')
        return redirect(url_for('project_detail', project_id=project.id))
        
    return render_template('project_detail.html', project=project, users=users)

@app.route('/tasks/<int:task_id>/delete')
@login_required
def delete_task(task_id):
    if current_user.role != 'admin':
        flash('Only admins can delete tasks.', 'error')
        return redirect(url_for('dashboard'))
        
    task = Task.query.get_or_404(task_id)
    project_id = task.project_id
    db.session.delete(task)
    db.session.commit()
    flash('Task deleted successfully.', 'success')
    return redirect(url_for('project_detail', project_id=project_id))

# API for updating task status using JavaScript fetch
@app.route('/api/tasks/<int:task_id>/status', methods=['POST'])
@login_required
def update_task_status(task_id):
    task = Task.query.get_or_404(task_id)
    
    # Check if user is admin or the assigned member
    if current_user.role != 'admin' and task.assignee_id != current_user.id:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 403
        
    data = request.get_json()
    new_status = data.get('status')
    
    if new_status in ['Pending', 'In Progress', 'Completed']:
        task.status = new_status
        db.session.commit()
        return jsonify({'success': True, 'message': 'Status updated'})
    return jsonify({'success': False, 'message': 'Invalid status'}), 400

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)
