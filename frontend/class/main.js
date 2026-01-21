// Dark mode detection
if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.classList.add('dark');
}
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
    if (event.matches) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
});

// App State
const state = {
    currentClass: null,
    classes: [
    
    ],
    attendanceHistory: []
};

async function fetchClassrooms() {
  try {
    const res = await fetch('http://127.0.0.1:8000/api/classrooms/');  // Django API endpoint
    const data = await res.json();
    
    // Transform API data to your state structure
    state.classes = data.map(c => ({
      id: c.id,
      name: c.name,
      room: c.room,
      location: c.building,
      latitude: c.latitude,
      longitude: c.longitude,
      radius: c.radius_m,
      time: formatTime(c.time_start, c.time_end), // optional helper
      status: 'upcoming', // can add logic to check current time
      attended: false
    }));

    renderClassList();
    updateStats();
    console.log('Classrooms fetched:', state.classes);
  } catch (err) {
    console.error('Failed to fetch classrooms:', err);
  }
}

// Optional helper to format start/end times
function formatTime(start, end) {
  const s = new Date(`1970-01-01T${start}`);
  const e = new Date(`1970-01-01T${end}`);
  return `${s.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${e.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

// Initialize app
function init() {
    console.log(faceapi)
    fetchClassrooms();
    renderClassList();
    updateStats();
    updateGreeting();
    loadFaceModels();
}

async function loadFaceModels() {
    await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri('./models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('./models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('./models'),
        faceapi.nets.ageGenderNet.loadFromUri('./models'),
        faceapi.nets.faceExpressionNet.loadFromUri('./models'),
    ])
    console.log('models loaded');
}

// Get user location from ipinfo
async function getUserLocationFromIP() {
    
    try {
      const res = await fetch("https://ipinfo.io/json");
    const data = await res.json();

    const [lat, lng] = data.loc.split(",");
    return {
        lat: parseFloat(lat),
        lng: parseFloat(lng), };
    } catch (error) {
       return {
        lat: 6.4541 ,
        lng: 3.3947,
        
    };
    
    }
  
    
 
}

// Haversine distance (meters)

function getDistanceMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}


// store the stream globally
 
const videoFeed = document.getElementById('video');
let videoStream = null;
async function startCamera() {
  try {
    stopCamera(); // stop any previous camera
    videoStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    videoFeed.srcObject = videoStream;
    await videoFeed.play();
  } catch (err) {
    console.error('Could not start camera:', err);
    alert('Camera not accessible. Make sure no other app is using it and permissions are allowed.');
  }
}

function stopCamera() {
  if (videoStream) {
    videoStream.getTracks().forEach(track => track.stop());
    videoStream = null;

    
    if (videoFeed) videoFeed.srcObject = null;
  }
}


// Update greeting based on time
function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = 'Good morning';
    if (hour >= 12 && hour < 17) greeting = 'Good afternoon';
    else if (hour >= 17) greeting = 'Good evening';
    document.querySelector('.welcome-greeting').textContent = greeting + ',';
}

// Render class list
function renderClassList() {
    const container = document.getElementById('class-list');
    container.innerHTML = state.classes.map(cls => `
        <div class="class-card" data-class-id="${cls.id}">
          <div class="class-info">
            <h4 class="class-name">${cls.name}</h4>
            <div class="class-meta">
              <span class="class-meta-item">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                ${cls.time}
              </span>
              <span class="class-meta-item">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                </svg>
                ${cls.room}
              </span>
            </div>
          </div>
          ${cls.attended
            ? `<span class="class-status status-active">Attended</span>`
            : `<button class="btn btn-primary btn-attend" onclick="startAttendance(${cls.id})">Attend</button>`
        }
        </div>
      `).join('');
}

// Update statistics
function updateStats() {
    const total = state.classes.length;
    const attended = state.classes.filter(c => c.attended).length;
    const rate = total > 0 ? Math.round((attended / total) * 100) : 0;

    document.getElementById('total-classes').textContent = total;
    document.getElementById('attended-count').textContent = attended;
    document.getElementById('attendance-rate').textContent = rate + '%';
}

// Navigation
function navigateTo(screenId) {
    // hide all screens
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));

    // show the target screen
    document.getElementById(screenId).classList.add("active");

    // special actions per screen
    if (screenId === "home-screen") {
        renderClassList();
        updateStats();
         stopCamera(); // stop camera after verification
    } else if (screenId === "attendance-screen") {
        renderAttendanceHistory();
         stopCamera(); // stop camera after verification
    } else if (screenId === "face-screen") {
    if (!videoStream) { // only start if not already running
        startCamera();
        face_rec();
    }
}
}


// Start attendance process 
function startAttendance(classId) {
    state.currentClass = state.classes.find(c => c.id === classId);
    if (!state.currentClass) return;

    document.getElementById('location-name').textContent = state.currentClass.location;
    document.getElementById('location-address').textContent = state.currentClass.room;
    navigateTo('location-screen');
}


// Verify location
async function verifyLocation() {
    if (!state.currentClass) return;

    showLoading("Verifying location...");

    try {
        const userLocation = await getUserLocationFromIP();

        const classLat = state.currentClass.latitude;
        const classLng = state.currentClass.longitude;

        const distance = getDistanceMeters(
            userLocation.lat,
            userLocation.lng,
            classLat,
            classLng
        );

        const ALLOWED_RADIUS = 100; // meters
        console.log('current class latitude', classLat, '-', userLocation.lat);
        console.log('current class lng', classLng, '-', userLocation.lng);
        hideLoading();

        if (distance <= ALLOWED_RADIUS) {

            navigateTo("face-screen");
        } else {
            alert(
                `You are too far from the class location.\nDistance: ${Math.round(distance)}m`
            );

        }
    } catch (err) {
        hideLoading();
        alert("Unable to verify location. Check internet connection.");
        console.error(err);
    }
}

// Verify face
async function verifyFace() {
  showLoading("Verifying face...");

  const video = document.getElementById("video");

  // detect faces and descriptors
  const detections = await faceapi
    .detectAllFaces(video)
    .withFaceLandmarks()
    .withFaceDescriptors();

  hideLoading();

  if (!detections.length) {
    alert("No face detected. Try again.");
    return;
  }

  // match against stored descriptors
  let attendanceRecorded = false;
  detections.forEach(d => {
    if (!d.descriptor) return;
    const match = faceMatcher.findBestMatch(d.descriptor);
    if (match && match.label && match.label !== 'unknown') {
      if (!state.attendanceHistory.some(a => a.name === match.label && a.classId === state.currentClass.id && isSameDay(a.t, Date.now()))) {
        state.attendanceHistory.push({
          name: match.label,
          classId: state.currentClass.id,
          className: state.currentClass.name,
          t: Date.now()
        });
        attendanceRecorded = true;
        markAttendance(); // move to success screen
    stopCamera();
      }
    }
  });

  if (attendanceRecorded) {
    markAttendance(); // move to success screen
    stopCamera(); // stop camera after verification
  } else {
    alert("Face not recognized or already marked attendance today");
    stopCamera(); // stop camera after verification
  }
}



// Mark attendance
function markAttendance() {
    if (!state.currentClass) return;

    state.currentClass.attended = true;
    state.attendanceHistory.push({
        ...state.currentClass,
        timestamp: new Date().toLocaleTimeString()
    });

    document.getElementById('success-class-name').textContent = state.currentClass.name;
    navigateTo('success-screen');
}

// Render attendance history
function renderAttendanceHistory() {
    const container = document.getElementById('attendance-list');

    if (state.attendanceHistory.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
            <p>No attendance records yet</p>
          </div>
        `;
        return;
    }

    container.innerHTML = state.attendanceHistory.map(record => `
        <div class="attendance-item">
          <div class="class-info">
            <h4 class="class-name">${record.name}</h4>
            <div class="class-meta">
              <span class="class-meta-item">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                ${record.timestamp}
              </span>
              <span class="class-meta-item">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                </svg>
                ${record.room}
              </span>
            </div>
          </div>
          <div class="attendance-check">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
        </div>
      `).join('');
}

// Loading overlay
function showLoading(text) {
    document.getElementById('loading-text').textContent = text;
    document.getElementById('loading-overlay').classList.add('active');
}

function hideLoading() {
    document.getElementById('loading-overlay').classList.remove('active');
}

// Logout modal
function showLogoutModal() {
    document.getElementById('logout-modal').classList.add('active');
}

function hideLogoutModal() {
    document.getElementById('logout-modal').classList.remove('active');
}

function logout() {
    hideLogoutModal();
    showLoading('Logging out...');
    setTimeout(() => {
        hideLoading();
        // Reset state
        state.classes.forEach(c => c.attended = false);
        state.attendanceHistory = [];
        renderClassList();
        updateStats();
    }, 1000);
}

let faceMatcher;
let labeledDescriptors = [];
async function get_stored_descriptor() {
  const req = await fetch('http://127.0.0.1:8000/api/get-faces/');
  const data = await req.json();
  
  return data;
}




    
   
    const overlay = document.getElementById('overlay');
    const ctx = overlay.getContext('2d');


const face_rec = async  () => {
      console.log('Starting recognition...');
      const get_stored_descriptor_ver = await get_stored_descriptor()
      console.log(get_stored_descriptor_ver)
    
      // Handle array response from API
      get_stored_descriptor_ver.forEach(user => {
        const descriptor = user.descriptor;
        labeledDescriptors.push(new faceapi.LabeledFaceDescriptors(descriptor.label, [new Float32Array(descriptor.descriptors[0])]));
      });
      
  faceMatcher = new faceapi.FaceMatcher(labeledDescriptors);
      //if (!faceMatcher) return alert('Register at least one face first');

      overlay.width = videoFeed.width;
      overlay.height = videoFeed.height;
       let attendanceRecorded = false;

      setInterval(async () => {
        
        const detections = await faceapi.detectAllFaces(videoFeed).withFaceLandmarks().withFaceDescriptors();
        console.log('Detections:', detections);
        ctx.clearRect(0, 0, overlay.width, overlay.height);

        detections.forEach(d => {
          const bestMatch = faceMatcher.findBestMatch(d.descriptor);
          console.log('Best Match:', bestMatch.toString());
          if (!bestMatch || bestMatch.label === 'unknown') return;
          if (bestMatch.distance < 0.5){
            attendanceRecorded = true;
            document.getElementById('success-student-name').textContent = bestMatch.label;
        markAttendance(); // move to success screen
    stopCamera();
          }
          const box = d.detection.box;
          ctx.strokeStyle = 'green';
          ctx.lineWidth = 2;
          ctx.strokeRect(box.x, box.y, box.width, box.height);
          ctx.font = '16px Arial';
          ctx.fillStyle = 'green';
          ctx.fillText(bestMatch.toString(), box.x, box.y - 5);
        });
      }, 200);
    };


    
// Initialize
init();



