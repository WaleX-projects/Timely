🕒 Timely — AI-Powered Biometric Attendance
Timely is a high-integrity attendance management system that eliminates "proxy attendance" by using facial recognition. Built with Django REST Framework and InsightFace, it provides lecturers with a powerful dashboard to manage classrooms and students with a seamless, card-less attendance experience.
🚀 Features
For Lecturers
 * Secure Dashboard: Standard Username/Password login with JWT authentication.
 * Class Management: Create and manage classrooms with specific locations (GPS coordinates) and time windows.
 * Advanced Analytics: * View all unique students who have ever attended your classes.
   * Drill down into a specific student's attendance history.
   * Monitor "Active" sessions in real-time.
 * Session Control: Start/Stop attendance sessions with a single click.
For Students
 * Biometric Enrollment: One-time face registration to link a face to a matriculation number.
 * Seamless Attendance: Simply appear before the camera during an active session to be marked present.
🛠️ Tech Stack
 * Backend: Python 3.10+ / Django 5.x / Django REST Framework
 * AI Engine: InsightFace (Buffalo_L) / OpenCV / NumPy
 * Database: * PostgreSQL: Relational data (Users, Classrooms, Attendance logs).
   * ChromaDB: Vector database for high-speed facial embedding search.
 * Authentication: SimpleJWT (JSON Web Tokens)
 * Environment: Optimized for deployment on Linux and mobile terminal environments (Termux).
📦 Installation & Setup
1. Prerequisites
Ensure you have Python installed. If you are on Termux (Android), ensure you are working in the internal home directory (~) to avoid permission issues with virtual environments.
2. Clone and Environment
git clone https://github.com/yourusername/timely-backend.git
cd timely-backend

# Create Virtual Environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

3. Install Dependencies
pip install -r requirements.txt

4. Database Initialization
python manage.py makemigrations
python manage.py migrate

5. AI Model Setup
Place your buffalo_sc model files in the my_models/ directory. The system expects:
 * det_10g.onnx
 * w600k_r50.onnx
📡 API Reference
Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | /login/ | Get JWT access/refresh tokens. |
| GET | /me/ | Get current logged-in lecturer profile. |
Attendance & AI
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/register-face/ | Enroll student face (name, matric_no, image). |
| POST | /api/get-faces/ | Verify student face and log attendance for a class. |
Lecturer Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/attendance/lecturer-students/ | List all students who attended your classes. |
| GET | /api/attendance/{id}/student-history/ | Full attendance history for a specific student. |
| GET | /api/classrooms/ | List and manage your created classrooms. |
🧠 How it Works
 * Face Extraction: When an image is sent to the API, InsightFace detects the face and converts it into a 512-dimensional vector (embedding).
 * Vector Search: The embedding is sent to ChromaDB. The system performs a "Nearest Neighbor" search to find the closest matching matriculation number.
 * Validation: If the similarity score is above the threshold (e.g., 0.6), the identity is verified.
 * Logging: Django checks if the class is currently active and if the student has already marked attendance for that day before saving the record.
📱 Mobile Development Note (Termux)

📝 License
This project is licensed under the MIT License.
