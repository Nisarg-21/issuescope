
from pathlib import Path  

from flask import Flask, jsonify  

from webapp.models import db        
from webapp.routes import api_bp    


def create_app(database_uri=None):
    

    app = Flask(__name__)  

    if not database_uri:  
        db_file_path = Path(__file__).resolve().parents[1] / "issues.db"
        database_uri = f"sqlite:///{db_file_path}"  

    app.config["SQLALCHEMY_DATABASE_URI"] = database_uri  
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False   

    db.init_app(app)           
    app.register_blueprint(api_bp)  

    with app.app_context():   
        db.create_all()       

    @app.get("/")  
    def health():
        return jsonify({
            "status": "ok",   
            "message": "Repository Issue Difficulty Classifier backend"  
        })

    return app  


app = create_app()

if __name__ == "__main__":  
    app.run(host="0.0.0.0", port=5000, debug=True)  
