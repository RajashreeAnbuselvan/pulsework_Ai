\# PulseWorks AI



PulseWorks AI is a task management web application developed using the MERN stack. It helps users organize tasks, track progress and manage their work efficiently. The application also includes AI-powered features using Google Gemini.



\## Features



\- User registration and login

\- JWT-based authentication

\- Role-based access for Admin and Member

\- Create, update, view and delete tasks

\- Manage task status and priorities

\- Set task due dates

\- Upload profile images and task attachments

\- Update and manage user profiles

\- AI chat assistance

\- AI-generated task descriptions

\- AI-powered task summaries



\## Tech Stack



| Category | Technologies |

|---|---|

| Frontend | React.js, Vite |

| Backend | Node.js, Express.js |

| Database | MongoDB, Mongoose |

| Authentication | JWT, bcrypt |

| AI Integration | Google Gemini API |

| File Storage | Cloudinary, Multer |

| API Communication | Axios |

| Styling | CSS, Tailwind CSS |

| Version Control | Git, GitHub |



\## Installation and Setup



\### Prerequisites



\- Node.js and npm

\- MongoDB database

\- Cloudinary account

\- Google Gemini API key



\### 1. Clone the Repository



```bash

git clone https://github.com/VainaviNehru/PulseWorks-AI.git

cd PulseWorks-AI

```



\### 2. Backend Setup



```bash

cd server

npm install

```



Create a `.env` file inside the `server` directory and configure the required environment variables for MongoDB, JWT, Cloudinary and Google Gemini.



Start the backend:



```bash

node index.js

```



\### 3. Frontend Setup



Open another terminal:



```bash

cd client

npm install

```



Create a `.env` file inside the `client` directory:



```env

VITE\_API\_URL=http://localhost:5000/api

```



Start the frontend:



```bash

npm run dev

```



\### 4. Access the Application



Open the following URL in your browser:



`http://localhost:5173`



\## Developer



\*\*Vainavi Nehru\*\*



GitHub: \[VainaviNehru](https://github.com/VainaviNehru)



Project Repository: \[PulseWorks AI](https://github.com/VainaviNehru/PulseWorks-AI)



\---



\*\*PulseWorks AI – Task Management with AI Integration.\*\*

