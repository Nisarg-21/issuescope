
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Issue(db.Model):

    __tablename__ = "issues"  

    id = db.Column(db.Integer, primary_key=True)  
    title = db.Column(db.String(300), nullable=False, default="")  
    description = db.Column(db.Text, nullable=False, default="")   
    labels = db.Column(db.Text, nullable=False, default="")        
    comment_count = db.Column(db.Integer, nullable=False, default=0)  
    last_updated = db.Column(db.String(64), nullable=False, default="")  
    difficulty = db.Column(db.String(20), nullable=True, index=True)     
    repo_name = db.Column(db.String(200), nullable=False, index=True)    
    url = db.Column(db.String(500), nullable=False, unique=True, index=True)  

    def labels_as_list(self):
        if not self.labels:   
            return []         

        label_list = []                         
        for label in self.labels.split(","):    
            clean_label = label.strip()         
            if clean_label:                     
                label_list.append(clean_label)  
        return label_list                       

    def to_dict(self):
        return {
            "id": self.id,                        
            "title": self.title,                  
            "description": self.description,      
            "labels": self.labels_as_list(),      
            "comment_count": self.comment_count,  
            "last_updated": self.last_updated,    
            "difficulty": self.difficulty,        
            "repo_name": self.repo_name,          
            "url": self.url,                      
        }
