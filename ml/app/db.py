import mysql.connector
from mysql.connector import pooling
import json
import os
from typing import Dict, Any, List, Optional

MYSQL_HOST = os.getenv("MYSQL_HOST", "localhost")
MYSQL_PORT = int(os.getenv("MYSQL_PORT", 3306))
MYSQL_USER = os.getenv("MYSQL_USER", "root")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "3011")
MYSQL_DATABASE = os.getenv("MYSQL_DATABASE", "careergraph_db")

def get_connection():
    return mysql.connector.connect(
        host=MYSQL_HOST,
        port=MYSQL_PORT,
        user=MYSQL_USER,
        password=MYSQL_PASSWORD,
        database=MYSQL_DATABASE,
        autocommit=True
    )

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS dashboard_stats (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(64) DEFAULT 'default_user',
            keyword_match_score INT DEFAULT 0,
            readability_score INT DEFAULT 0,
            layout_ranking INT DEFAULT 0,
            formatting_score INT DEFAULT 0,
            typography_score INT DEFAULT 0,
            overall_performance INT DEFAULT 0,
            communication_score INT DEFAULT 0,
            technical_mcq_score INT DEFAULT 0,
            programming_score INT DEFAULT 0,
            score_history JSON NULL,
            areas_to_improve JSON NULL,
            radar_skills JSON NULL,
            skills_comparison JSON NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS resumes_db (
            id INT AUTO_INCREMENT PRIMARY KEY,
            filename VARCHAR(255) NOT NULL,
            content LONGTEXT,
            design_info JSON,
            claims JSON,
            all_skills JSON,
            overall_score INT DEFAULT 0,
            uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS optimizations_db (
            id INT AUTO_INCREMENT PRIMARY KEY,
            resume_id INT,
            job_title VARCHAR(255),
            job_description LONGTEXT,
            match_score INT DEFAULT 0,
            match_results JSON,
            optimized_bullets JSON,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    cursor.execute("SELECT COUNT(*) FROM dashboard_stats")
    row_count = cursor.fetchone()[0]
    if row_count == 0:
        cursor.execute("""
            INSERT INTO dashboard_stats (
                user_id, keyword_match_score, readability_score, layout_ranking,
                formatting_score, typography_score, overall_performance,
                communication_score, technical_mcq_score, programming_score,
                score_history, areas_to_improve, radar_skills, skills_comparison
            ) VALUES (
                'default_user', 0, 0, 0, 0, 0, 0, 0, 0, 0,
                %s, %s, %s, %s
            )
        """, (
            json.dumps([{"label": "Initial", "score": 0}]),
            json.dumps([
                {"name": "Keyword Optimization", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #F97316 0%, #FBBF24 100%)"},
                {"name": "Action Verbs & Impact", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #FB923C 0%, #FBBF24 100%)"},
                {"name": "Skills Alignment with JD", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)"},
                {"name": "Quantified Results", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)"}
            ]),
            json.dumps([
                {"name": "Python", "user": 0, "required": 0},
                {"name": "SQL", "user": 0, "required": 0},
                {"name": "Data Visualization", "user": 0, "required": 0},
                {"name": "Machine Learning", "user": 0, "required": 0},
                {"name": "Communication", "user": 0, "required": 0},
                {"name": "Leadership", "user": 0, "required": 0}
            ]),
            json.dumps([
                {"name": "Python", "resume": 0, "jd": 0},
                {"name": "SQL", "resume": 0, "jd": 0},
                {"name": "Machine Learning", "resume": 0, "jd": 0},
                {"name": "Java", "resume": 0, "jd": 0},
                {"name": "Data Analysis", "resume": 0, "jd": 0},
                {"name": "Communication", "resume": 0, "jd": 0}
            ])
        ))
    cursor.close()
    conn.close()

def get_dashboard_stats(user_id: str = "default_user") -> Dict[str, Any]:
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM dashboard_stats WHERE user_id = %s ORDER BY id DESC LIMIT 1", (user_id,))
    row = cursor.fetchone()
    cursor.close()
    conn.close()
    
    if not row:
        return {
            "keyword_match_score": 0,
            "readability_score": 0,
            "layout_ranking": 0,
            "formatting_score": 0,
            "typography_score": 0,
            "overall_performance": 0,
            "communication_score": 0,
            "technical_mcq_score": 0,
            "programming_score": 0,
            "score_history": [{"label": "Initial", "score": 0}],
            "areas_to_improve": [
                {"name": "Keyword Optimization", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #F97316 0%, #FBBF24 100%)"},
                {"name": "Action Verbs & Impact", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #FB923C 0%, #FBBF24 100%)"},
                {"name": "Skills Alignment with JD", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)"},
                {"name": "Quantified Results", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)"}
            ],
            "radar_skills": [
                {"name": "Python", "user": 0, "required": 0},
                {"name": "SQL", "user": 0, "required": 0},
                {"name": "Data Visualization", "user": 0, "required": 0},
                {"name": "Machine Learning", "user": 0, "required": 0},
                {"name": "Communication", "user": 0, "required": 0},
                {"name": "Leadership", "user": 0, "required": 0}
            ],
            "skills_comparison": [
                {"name": "Python", "resume": 0, "jd": 0},
                {"name": "SQL", "resume": 0, "jd": 0},
                {"name": "Machine Learning", "resume": 0, "jd": 0},
                {"name": "Java", "resume": 0, "jd": 0},
                {"name": "Data Analysis", "resume": 0, "jd": 0},
                {"name": "Communication", "resume": 0, "jd": 0}
            ]
        }
    
    def parse_json(val, default):
        if val is None:
            return default
        if isinstance(val, (list, dict)):
            return val
        try:
            return json.loads(val)
        except Exception:
            return default

    return {
        "id": row["id"],
        "user_id": row["user_id"],
        "keyword_match_score": row["keyword_match_score"] or 0,
        "readability_score": row["readability_score"] or 0,
        "layout_ranking": row["layout_ranking"] or 0,
        "formatting_score": row["formatting_score"] or 0,
        "typography_score": row["typography_score"] or 0,
        "overall_performance": row["overall_performance"] or 0,
        "communication_score": row["communication_score"] or 0,
        "technical_mcq_score": row["technical_mcq_score"] or 0,
        "programming_score": row["programming_score"] or 0,
        "score_history": parse_json(row["score_history"], [{"label": "Initial", "score": 0}]),
        "areas_to_improve": parse_json(row["areas_to_improve"], []),
        "radar_skills": parse_json(row["radar_skills"], []),
        "skills_comparison": parse_json(row["skills_comparison"], []),
        "updated_at": str(row["updated_at"]) if row.get("updated_at") else None
    }

def update_dashboard_stats(user_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    
    fields = []
    values = []
    json_fields = {"score_history", "areas_to_improve", "radar_skills", "skills_comparison"}
    
    for k, v in updates.items():
        if k in json_fields:
            fields.append(f"{k} = %s")
            values.append(json.dumps(v) if not isinstance(v, str) else v)
        elif k in {"keyword_match_score", "readability_score", "layout_ranking",
                   "formatting_score", "typography_score", "overall_performance",
                   "communication_score", "technical_mcq_score", "programming_score"}:
            fields.append(f"{k} = %s")
            values.append(int(v) if v is not None else 0)
            
    if fields:
        values.append(user_id)
        sql = f"UPDATE dashboard_stats SET {', '.join(fields)} WHERE user_id = %s"
        cursor.execute(sql, tuple(values))
        
    cursor.close()
    conn.close()
    return get_dashboard_stats(user_id)

def reset_dashboard_to_zero(user_id: str = "default_user") -> Dict[str, Any]:
    zero_stats = {
        "keyword_match_score": 0,
        "readability_score": 0,
        "layout_ranking": 0,
        "formatting_score": 0,
        "typography_score": 0,
        "overall_performance": 0,
        "communication_score": 0,
        "technical_mcq_score": 0,
        "programming_score": 0,
        "score_history": [
            {"label": "Initial", "score": 0},
            {"label": "V1", "score": 0},
            {"label": "V2", "score": 0},
            {"label": "V3", "score": 0},
            {"label": "V4", "score": 0},
            {"label": "V5", "score": 0}
        ],
        "areas_to_improve": [
            {"name": "Keyword Optimization", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #F97316 0%, #FBBF24 100%)"},
            {"name": "Action Verbs & Impact", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #FB923C 0%, #FBBF24 100%)"},
            {"name": "Skills Alignment with JD", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)"},
            {"name": "Quantified Results", "score": 0, "target": 0, "gradient": "linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)"}
        ],
        "radar_skills": [
            {"name": "Python", "user": 0, "required": 0},
            {"name": "SQL", "user": 0, "required": 0},
            {"name": "Data Visualization", "user": 0, "required": 0},
            {"name": "Machine Learning", "user": 0, "required": 0},
            {"name": "Communication", "user": 0, "required": 0},
            {"name": "Leadership", "user": 0, "required": 0}
        ],
        "skills_comparison": [
            {"name": "Python", "resume": 0, "jd": 0},
            {"name": "SQL", "resume": 0, "jd": 0},
            {"name": "Machine Learning", "resume": 0, "jd": 0},
            {"name": "Java", "resume": 0, "jd": 0},
            {"name": "Data Analysis", "resume": 0, "jd": 0},
            {"name": "Communication", "resume": 0, "jd": 0}
        ]
    }
    return update_dashboard_stats(user_id, zero_stats)

def save_resume(filename: str, content: str, design_info: Dict, claims: List, all_skills: List, overall_score: int = 0) -> int:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """INSERT INTO resumes_db (filename, content, design_info, claims, all_skills, overall_score) 
           VALUES (%s, %s, %s, %s, %s, %s)""",
        (filename, content, json.dumps(design_info), json.dumps(claims), json.dumps(all_skills), overall_score)
    )
    resume_id = cursor.lastrowid
    cursor.close()
    conn.close()
    return resume_id

def get_latest_resume() -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM resumes_db ORDER BY uploaded_at DESC LIMIT 1")
    row = cursor.fetchone()
    cursor.close()
    conn.close()
    if row:
        def parse_json(val, default):
            if val is None:
                return default
            if isinstance(val, (list, dict)):
                return val
            try:
                return json.loads(val)
            except Exception:
                return default

        return {
            "id": row["id"],
            "filename": row["filename"],
            "content": row["content"],
            "design_intelligence": parse_json(row["design_info"], {}),
            "claims": parse_json(row["claims"], []),
            "all_skills": parse_json(row["all_skills"], []),
            "overall_score": row["overall_score"] or 0,
            "uploaded_at": str(row["uploaded_at"]) if row.get("uploaded_at") else None
        }
    return None

def get_all_resumes() -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT id, filename, design_info, claims, all_skills, overall_score, uploaded_at FROM resumes_db ORDER BY uploaded_at DESC LIMIT 10")
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    result = []
    for r in rows:
        def parse_json(val, default):
            if val is None:
                return default
            if isinstance(val, (list, dict)):
                return val
            try:
                return json.loads(val)
            except Exception:
                return default
        skills = parse_json(r["all_skills"], [])
        claims = parse_json(r["claims"], [])
        design = parse_json(r["design_info"], {})
        result.append({
            "id": r["id"],
            "filename": r["filename"],
            "skills_count": len(skills),
            "claims_count": len(claims),
            "design_intelligence": design,
            "overall_score": r["overall_score"] or 0,
            "uploaded_at": str(r["uploaded_at"]) if r.get("uploaded_at") else None
        })
    return result

def save_optimization(resume_id: int, job_title: str, job_description: str, match_score: int, match_results: List, optimized_bullets: List) -> int:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """INSERT INTO optimizations_db (resume_id, job_title, job_description, match_score, match_results, optimized_bullets)
           VALUES (%s, %s, %s, %s, %s, %s)""",
        (resume_id, job_title, job_description, match_score, json.dumps(match_results), json.dumps(optimized_bullets))
    )
    opt_id = cursor.lastrowid
    cursor.close()
    conn.close()
    return opt_id

def get_all_optimizations() -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT id, resume_id, job_title, job_description, match_score, match_results, optimized_bullets, created_at 
        FROM optimizations_db 
        ORDER BY created_at DESC LIMIT 50
    """)
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    result = []
    for r in rows:
        bullets = []
        if r["optimized_bullets"]:
            try:
                bullets = json.loads(r["optimized_bullets"]) if isinstance(r["optimized_bullets"], str) else r["optimized_bullets"]
            except Exception:
                bullets = []
        matches = []
        if r.get("match_results"):
            try:
                matches = json.loads(r["match_results"]) if isinstance(r["match_results"], str) else r["match_results"]
            except Exception:
                matches = []
        result.append({
            "id": r["id"],
            "resume_id": r["resume_id"],
            "job_title": r["job_title"] or "Target Role",
            "job_description": r.get("job_description") or "",
            "match_score": r["match_score"] or 0,
            "match_results": matches,
            "optimized_bullets": bullets,
            "created_at": str(r["created_at"]) if r.get("created_at") else None,
            "bullet_count": len(bullets)
        })
    return result

def delete_optimization(opt_id: int) -> bool:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM optimizations_db WHERE id = %s", (opt_id,))
    affected = cursor.rowcount
    cursor.close()
    conn.close()
    return affected > 0
