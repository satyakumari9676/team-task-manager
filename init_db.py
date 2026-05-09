from app import app, db, User, Project, Task
from werkzeug.security import generate_password_hash

with app.app_context():
    # Create all tables
    db.create_all()

    # Check if admin already exists
    admin = User.query.filter_by(username='admin').first()
    if not admin:
        hashed_password = generate_password_hash('admin123', method='pbkdf2:sha256')
        admin = User(username='admin', password_hash=hashed_password, role='admin')
        db.session.add(admin)
        print("Created admin user (username: admin, password: admin123)")

    # Check if demo member exists
    member = User.query.filter_by(username='demo').first()
    if not member:
        hashed_password = generate_password_hash('demo123', method='pbkdf2:sha256')
        member = User(username='demo', password_hash=hashed_password, role='member')
        db.session.add(member)
        print("Created member user (username: demo, password: demo123)")

    db.session.commit()
    print("Database initialization complete.")
