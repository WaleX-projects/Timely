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

    // App State closeAlertModal
    const state = {
      isRegistered: false,
      faceIdCaptured: false,
      user: {
        fullName: '',
        matricNumber: '',
        Descriptors:null,
      }
    };

async function registerFace() {
   
    const name = document.getElementById('fullName').value.trim();
    const matric_no = document.getElementById('matricNumber').value.trim();
    const descriptor = state.user.Descriptors
    

    
    const res = await fetch('http://127.0.0.1:8000/api/register-face/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name,matric_no, descriptor })
    });

    const data = await res.json();
    if (data.status === 'ok') alert(`Face registered for ${name}`);
    else alert(`Error: ${JSON.stringify(data.errors)}`);
}
    
   const videoFeed = document.getElementById('video');
    const overlay = document.getElementById('overlay')

    let videoStream = null;
    // camera start 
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
// camera stop
    function stopCamera() {
      if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;

     
        if (videoFeed) videoFeed.srcObject = null;
      }
    }

    async function loadFaceModels() {
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri('../models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('../models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('../models'),
        faceapi.nets.ageGenderNet.loadFromUri('../models'),
        faceapi.nets.faceExpressionNet.loadFromUri('../models'),
      ])
      console.log('models loaded');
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


    // Registration Functions
    function openFaceCaptureModal() {
      document.getElementById('face-capture-modal').classList.add('active');
      startCamera();
    }

    function closeFaceCaptureModal() {
      
      document.getElementById('face-capture-modal').classList.remove('active');
    }

    async function captureFaceId() {
        const detections = await faceapi.detectSingleFace(videoFeed).withFaceLandmarks().withFaceDescriptor();
        console.log(detections);
        if (!detections) return  showAlertModal('error', 'No fice noFace ID Captured', 'No face detected. Position your face in front of the camera');
         const descriptor = detections.descriptor;
      //console.log('Descriptor:', descriptor);
      const label = fullName.value.trim()
      state.user.Descriptors = new faceapi.LabeledFaceDescriptors(label,[descriptor]);
      state.user.faceMatcher = new faceapi.FaceMatcher(state.user.Descriptors);
      closeFaceCaptureModal();
      showLoading('Capturing Face ID...');

      setTimeout(async() => {
        hideLoading();
        state.faceIdCaptured = true;
        updateFaceCaptureUI();
        showAlertModal('success', 'Face ID Captured', 'Your face has been successfully registered for verification.');
        
      }, 2000);
    }
    //welcome to 

    function updateFaceCaptureUI() {
      const box = document.getElementById('face-capture-box');
      const title = document.getElementById('face-capture-title');
      const desc = document.getElementById('face-capture-desc');
      const iconDefault = document.getElementById('face-icon-default');
      const iconSuccess = document.getElementById('face-icon-success');
      const error = document.getElementById('faceId-error');

      if (state.faceIdCaptured) {
        box.classList.add('captured');
        title.textContent = 'Face ID Captured';
        desc.textContent = 'Tap to recapture if needed';
        iconDefault.style.display = 'none';
        iconSuccess.style.display = 'block';
        error.classList.remove('visible');
      } else {
        box.classList.remove('captured');
        title.textContent = 'Capture Face ID';
        desc.textContent = 'Tap to register your face for verification';
        iconDefault.style.display = 'block';
        iconSuccess.style.display = 'none';
      }
    }

    function validateRegistration() {
      let isValid = true;
      const fullName = document.getElementById('fullName');
      const matricNumber = document.getElementById('matricNumber');
      const fullNameError = document.getElementById('fullName-error');
      const matricError = document.getElementById('matricNumber-error');
      const faceError = document.getElementById('faceId-error');

      // Reset errors
      fullName.classList.remove('error');
      matricNumber.classList.remove('error');
      fullNameError.classList.remove('visible');
      matricError.classList.remove('visible');
      faceError.classList.remove('visible');

      // Validate full name
      if (!fullName.value.trim() || fullName.value.trim().length < 2) {
        fullName.classList.add('error');
        fullNameError.classList.add('visible');
        isValid = false;
      }

      // Validate matric number
      if (!matricNumber.value.trim() || matricNumber.value.trim().length < 3) {
        matricNumber.classList.add('error');
        matricError.classList.add('visible');
        isValid = false;
      }

      // Validate face ID
      if (!state.faceIdCaptured) {
        faceError.classList.add('visible');
        isValid = false;
      }

      return isValid;
    }

    function submitRegistration() {
      if (!validateRegistration()) {
        return;
      }

      const fullName = document.getElementById('fullName').value.trim();
      const matricNumber = document.getElementById('matricNumber').value.trim();

      showLoading('Creating your account...');

      setTimeout(() => {
        hideLoading();
        state.isRegistered = true;
        state.user.fullName = fullName;
        state.user.matricNumber = matricNumber;
        console.log(state)
        //Store data in databse
        registerFace();
        // Update welcome name  showloading

        showAlertModal('success', 'Registration Complete', 'Welcome to Timely! You can now mark your attendance.');

        // Navigate to home after alert is closed
      }, 1500);
    }



    // Alert Modal Functions
    function showAlertModal(type, title, message) {
      const modal = document.getElementById('alert-modal');
      const iconContainer = document.getElementById('alert-icon');
      const successIcon = document.getElementById('alert-icon-success');
      const errorIcon = document.getElementById('alert-icon-error');
      const warningIcon = document.getElementById('alert-icon-warning');
      const alertTitle = document.getElementById('alert-title');
      const alertMessage = document.getElementById('alert-message');

      // Reset icons
      successIcon.style.display = 'none';
      errorIcon.style.display = 'none';
      warningIcon.style.display = 'none';
      iconContainer.classList.remove('success', 'error', 'warning');

      // Set icon and style based on type
      iconContainer.classList.add(type);
      if (type === 'success') {
        successIcon.style.display = 'block';
      } else if (type === 'error') {
        errorIcon.style.display = 'block';
      } else if (type === 'warning') {
        warningIcon.style.display = 'block';
      }

      alertTitle.textContent = title;
      alertMessage.textContent = message;
      modal.classList.add('active');
    }

    function closeAlertModal() {
      document.getElementById('alert-modal').classList.remove('active');
    }

    loadFaceModels();