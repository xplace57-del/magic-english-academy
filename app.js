/**
 * =========================================
 * MAGIC ENGLISH ACADEMY - APPLICATION ENGINE
 * =========================================
 * Clean, structured ES6 SPA framework.
 * Integrates Leaflet, LocalStorage persistence, custom canvas generation,
 * webcam dashboards, and dynamic admin panel updates.
 */

// Global Application Namespace
const app = {
  // App Core State
  state: {
    academyName: "Magic English",
    logoEmoji: "🎈",
    welcomeTitle: "¡Aprender Inglés es una Gran Aventura!",
    welcomeDesc: "En Magic English Academy transformamos el aprendizaje en juegos interactivos, canciones pegadizas e historias mágicas. ¡Diseñado especialmente para niños de 3 a 12 años!",
    showBanner: true,
    bannerText: "¡Inscripciones abiertas para el ciclo escolar de verano! 🍉",
    
    // Auth State
    currentUser: null,
    registeredUsers: [],

    // Carousel Data (Using the gorgeous generated premium kids illustrations!)
    carouselSlides: [
      {
        id: 1,
        image: "file:///C:/Users/pc/.gemini/antigravity/brain/54e023ee-5270-44ef-b726-0a137ff3ec9c/kids_classroom_1779833629857.png",
        title: "Lecciones Interactivas 🎒",
        subtitle: "Aprendizaje práctico a través del juego y la diversión activa"
      },
      {
        id: 2,
        image: "file:///C:/Users/pc/.gemini/antigravity/brain/54e023ee-5270-44ef-b726-0a137ff3ec9c/storytelling_classroom_1779833752270.png",
        title: "Cuentacuentos Mágicos 📚",
        subtitle: "Despertando la imaginación en inglés con mundos fantásticos"
      },
      {
        id: 3,
        image: "file:///C:/Users/pc/.gemini/antigravity/brain/54e023ee-5270-44ef-b726-0a137ff3ec9c/arts_crafts_class_1779833763940.png",
        title: "Talleres y Arte 🎨",
        subtitle: "Desarrollando la creatividad con vocabulario bilingüe"
      }
    ],
    carouselIndex: 0,
    carouselInterval: null,

    // Class Schedules
    schedules: [
      { id: 1, name: "Toddlers Phonics (3-5 años)", days: "Lunes y Miércoles", time: "16:00 - 17:00" },
      { id: 2, name: "Junior Explorers (6-8 años)", days: "Martes y Jueves", time: "17:00 - 18:30" },
      { id: 3, name: "Senior Achievers (9-12 años)", days: "Sábados", time: "10:00 - 13:00" }
    ],

    // Webcam Settings
    activeRoom: "room-1",
    isAudioMuted: true,
    webcamFullscreen: false,

    // Map Settings
    mapInitialized: false,
    mapInstance: null,
    mapCoords: [19.432608, -99.133209], // Center in Mexico City (dynamic customizable mockup)
    address: "Calle de la Diversión 123, Colonia Fantasía, Ciudad del Aprendizaje",
    contact: "+52 55 1234 5678\nhola@magicenglishacademy.com",
    hours: "Lunes a Viernes: 9:00 AM - 7:00 PM\nSábados: 10:00 AM - 2:00 PM",

    // Admin Access Gate State
    isAdminLogged: false
  },

  // Initialize Application
  init() {
    this.loadStateFromStorage();
    this.setupEventListeners();
    this.renderDynamicContent();
    this.carousel.startAutoPlay();
    
    // Check if user is already logged in
    if (this.state.currentUser) {
      this.updateNavbarUserPanel();
      this.webcam.unlockDashboard();
    }
    
    console.log("Magic English Academy App Initialized successfully!");
  },

  // Save state to localStorage
  saveStateToStorage() {
    localStorage.setItem("magic_english_state", JSON.stringify({
      academyName: this.state.academyName,
      logoEmoji: this.state.logoEmoji,
      welcomeTitle: this.state.welcomeTitle,
      welcomeDesc: this.state.welcomeDesc,
      showBanner: this.state.showBanner,
      bannerText: this.state.bannerText,
      carouselSlides: this.state.carouselSlides,
      schedules: this.state.schedules,
      address: this.state.address,
      contact: this.state.contact,
      hours: this.state.hours,
      mapCoords: this.state.mapCoords
    }));
  },

  // Load state from localStorage
  loadStateFromStorage() {
    const savedState = localStorage.getItem("magic_english_state");
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        Object.assign(this.state, parsed);
      } catch (e) {
        console.error("Error loading state from localStorage", e);
      }
    }

    // Load registered users and current user separately for security
    const savedUsers = localStorage.getItem("magic_english_users");
    if (savedUsers) {
      try {
        this.state.registeredUsers = JSON.parse(savedUsers);
      } catch (e) {}
    } else {
      // Add a mock parent for testing/demo purposes
      this.state.registeredUsers = [
        { name: "Maria Garcia", email: "maria@parent.com", child: "Liam", password: "password123" }
      ];
      localStorage.setItem("magic_english_users", JSON.stringify(this.state.registeredUsers));
    }

    const savedCurrentUser = sessionStorage.getItem("magic_english_current_user");
    if (savedCurrentUser) {
      try {
        this.state.currentUser = JSON.parse(savedCurrentUser);
      } catch (e) {}
    }

    const savedAdminLogged = sessionStorage.getItem("magic_english_admin_logged");
    if (savedAdminLogged === "true") {
      this.state.isAdminLogged = true;
    }
  },

  // Renders state-dependent UI sections in real-time
  renderDynamicContent() {
    // 1. Navbar & Header Logo
    const logoText = document.getElementById("brand-title");
    if (logoText) {
      logoText.innerHTML = `${this.state.academyName.split(' ')[0]}<span>${this.state.academyName.split(' ').slice(1).join(' ') || ''}</span>`;
    }
    const logoIcon = document.querySelector(".logo-icon");
    if (logoIcon) {
      logoIcon.textContent = this.state.logoEmoji;
    }

    // 2. Banner Announcement
    const banner = document.getElementById("banner-announcement");
    const bannerText = document.getElementById("banner-text");
    if (banner) {
      if (this.state.showBanner) {
        banner.style.display = "flex";
        if (bannerText) bannerText.textContent = this.state.bannerText;
      } else {
        banner.style.display = "none";
      }
    }

    // 3. Welcome Titles/Descriptions
    const welcomeTitle = document.getElementById("academy-welcome-title");
    if (welcomeTitle) {
      welcomeTitle.innerHTML = this.state.welcomeTitle;
    }
    const welcomeDesc = document.getElementById("academy-welcome-desc");
    if (welcomeDesc) {
      welcomeDesc.textContent = this.state.welcomeDesc;
    }

    // 4. Render Carousel slides in landing
    this.carousel.render();

    // 5. Render Location details dynamically
    const mapAddress = document.getElementById("map-info-address");
    if (mapAddress) mapAddress.innerHTML = this.state.address;
    
    const mapContact = document.getElementById("map-info-contact");
    if (mapContact) mapContact.innerHTML = this.state.contact.replace(/\n/g, '<br>');
    
    const mapHours = document.getElementById("map-info-hours");
    if (mapHours) mapHours.innerHTML = this.state.hours.replace(/\n/g, '<br>');

    // 6. Fill Admin forms with active values
    const adminAcadName = document.getElementById("admin-academy-name");
    if (adminAcadName) adminAcadName.value = this.state.academyName;

    const adminAcadEmoji = document.getElementById("admin-welcome-emoji");
    if (adminAcadEmoji) adminAcadEmoji.value = this.state.logoEmoji;

    const adminWelcTitle = document.getElementById("admin-welcome-title");
    if (adminWelcTitle) adminWelcTitle.value = this.state.welcomeTitle;

    const adminWelcDesc = document.getElementById("admin-welcome-desc");
    if (adminWelcDesc) adminWelcDesc.value = this.state.welcomeDesc;

    const adminToggleBanner = document.getElementById("admin-toggle-banner");
    if (adminToggleBanner) adminToggleBanner.checked = this.state.showBanner;

    const adminBannerText = document.getElementById("admin-banner-text");
    if (adminBannerText) adminBannerText.value = this.state.bannerText;

    // Fill Admin Location fields
    const adminLocAddress = document.getElementById("admin-location-address");
    if (adminLocAddress) adminLocAddress.value = this.state.address;

    const adminLocContact = document.getElementById("admin-location-contact");
    if (adminLocContact) adminLocContact.value = this.state.contact;

    const adminLocHours = document.getElementById("admin-location-hours");
    if (adminLocHours) adminLocHours.value = this.state.hours;

    const adminLocLat = document.getElementById("admin-location-lat");
    if (adminLocLat) adminLocLat.value = this.state.mapCoords[0];

    const adminLocLng = document.getElementById("admin-location-lng");
    if (adminLocLng) adminLocLng.value = this.state.mapCoords[1];

    // 7. Draw other admin dashboards
    this.admin.renderCarouselList();
    this.admin.renderSchedules();
    this.admin.renderUsersTable();
  },

  // DOM Navigation router
  navigateTo(viewId) {
    // Hide all views
    const views = document.querySelectorAll(".page-view");
    views.forEach(view => view.classList.remove("active-view"));

    // Deactivate all navbar items
    const navItems = document.querySelectorAll(".nav-links .nav-item");
    navItems.forEach(item => item.classList.remove("active"));

    // Activate selected view
    const targetView = document.getElementById(`view-${viewId}`);
    if (targetView) {
      targetView.classList.add("active-view");
    }

    // Highlight active link
    const activeNav = document.getElementById(`nav-${viewId}`);
    if (activeNav) {
      activeNav.classList.add("active");
    }

    // Special Lifecycle Hooks for Specific Views
    if (viewId === "map") {
      this.initGoogleMap();
    }

    // Hook: Verify Admin private gate locking on navigation
    if (viewId === "admin") {
      const lockScreen = document.getElementById("admin-gate-locked");
      const dashboard = document.getElementById("admin-panel-dashboard");
      if (lockScreen && dashboard) {
        if (this.state.isAdminLogged) {
          lockScreen.style.display = "none";
          dashboard.style.display = "block";
        } else {
          lockScreen.style.display = "flex";
          dashboard.style.display = "none";
        }
      }
    }

    // Auto-scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  // Initialize Google Maps embed (updates iframe src dynamically)
  initGoogleMap() {
    const iframe = document.getElementById("google-maps-iframe");
    if (!iframe) return;

    const [lat, lng] = this.state.mapCoords;
    // Build a Google Maps embed URL centered on the coords with a search pin
    const embedUrl = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d500!2d${lng}!3d${lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zLCE!5e0!3m2!1ses!2smx!4v${Date.now()}!5m2!1ses!2smx`;
    iframe.src = embedUrl;

    this.state.mapInitialized = true;
    console.log("Google Maps embed initialized at", lat, lng);
  },

  // Setup Event Listeners
  setupEventListeners() {
    // Re-verify banner text visibility in Admin Panel
    const adminToggleBanner = document.getElementById("admin-toggle-banner");
    const bannerGroup = document.getElementById("admin-banner-text-group");
    if (adminToggleBanner && bannerGroup) {
      adminToggleBanner.addEventListener("change", () => {
        bannerGroup.style.display = adminToggleBanner.checked ? "block" : "none";
      });
    }

    // Input changes reactive feedback in Register / Login forms
    const registerPass = document.getElementById("register-password");
    if (registerPass) {
      registerPass.addEventListener("input", () => {
        const errorDiv = document.getElementById("register-password-error");
        if (registerPass.value.length < 6) {
          errorDiv.textContent = "⚠️ La contraseña debe tener al menos 6 caracteres.";
          registerPass.style.borderColor = "var(--coral-joy)";
        } else {
          errorDiv.textContent = "";
          registerPass.style.borderColor = "var(--teal-adventure)";
        }
      });
    }
  },

  // Authentication controllers
  auth: {
    switchTab(tab) {
      const tabLogin = document.getElementById("tab-login");
      const tabRegister = document.getElementById("tab-register");
      const formLogin = document.getElementById("form-login");
      const formRegister = document.getElementById("form-register");
      const mascot = document.getElementById("auth-mascot-element");

      if (tab === 'login') {
        tabLogin.classList.add("active");
        tabRegister.classList.remove("active");
        formLogin.style.display = "flex";
        formRegister.style.display = "none";
        if (mascot) { mascot.textContent = "🦉"; mascot.style.animation = "wobble 3s infinite"; }
      } else {
        tabLogin.classList.remove("active");
        tabRegister.classList.add("active");
        formLogin.style.display = "none";
        formRegister.style.display = "flex";
        if (mascot) { mascot.textContent = "🦄"; mascot.style.animation = "bounce 1.5s infinite alternate"; }
      }
    },

    handleLogin(e) {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim().toLowerCase();
      const pass = document.getElementById("login-password").value;

      const user = app.state.registeredUsers.find(u => u.email === email && u.password === pass);

      if (user) {
        app.state.currentUser = user;
        sessionStorage.setItem("magic_english_current_user", JSON.stringify(user));
        app.showToast(`¡Bienvenido de nuevo, ${user.name}! 👋`, "success");
        app.updateNavbarUserPanel();
        app.webcam.unlockDashboard();
        app.navigateTo("webcam");
        
        // Clear login form fields
        document.getElementById("form-login").reset();
      } else {
        app.showToast("Correo o contraseña incorrectos. 😢", "error");
        const emailErr = document.getElementById("login-email-error");
        if (emailErr) emailErr.textContent = "❌ Credenciales no encontradas.";
      }
    },

    handleRegister(e) {
      e.preventDefault();
      const name = document.getElementById("register-name").value.trim();
      const child = document.getElementById("register-child").value.trim();
      const email = document.getElementById("register-email").value.trim().toLowerCase();
      const password = document.getElementById("register-password").value;

      if (password.length < 6) {
        app.showToast("Contraseña muy corta.", "error");
        return;
      }

      // Check if user already exists
      if (app.state.registeredUsers.some(u => u.email === email)) {
        app.showToast("Este correo ya está registrado. 🧐", "error");
        document.getElementById("register-email-error").textContent = "❌ Este correo ya tiene cuenta.";
        return;
      }

      const newUser = { name, child, email, password };
      app.state.registeredUsers.push(newUser);
      localStorage.setItem("magic_english_users", JSON.stringify(app.state.registeredUsers));

      // Auto login after successful register
      app.state.currentUser = newUser;
      sessionStorage.setItem("magic_english_current_user", JSON.stringify(newUser));

      app.showToast(`¡Cuenta familiar de ${child} creada! 🚀`, "success");
      app.updateNavbarUserPanel();
      app.webcam.unlockDashboard();
      app.navigateTo("webcam");

      // Reset form and Admin rendering
      document.getElementById("form-register").reset();
      app.admin.renderUsersTable();
    }
  },

  // Navbar User Panel update
  updateNavbarUserPanel() {
    const authBtn = document.getElementById("nav-auth-btn");
    const userPanel = document.getElementById("nav-user-panel");
    const userNameSpan = document.getElementById("user-display-name");

    if (this.state.currentUser) {
      if (authBtn) authBtn.style.display = "none";
      if (userPanel) userPanel.style.display = "block";
      if (userNameSpan) userNameSpan.textContent = `Familiar: ${this.state.currentUser.child}`;
    } else {
      if (authBtn) authBtn.style.display = "block";
      if (userPanel) userPanel.style.display = "none";
    }
  },

  // Logout Handler
  logout() {
    this.state.currentUser = null;
    sessionStorage.removeItem("magic_english_current_user");
    this.updateNavbarUserPanel();
    this.webcam.lockDashboard();
    this.showToast("Sesión cerrada. ¡Vuelve pronto! 🧸", "success");
    this.navigateTo("home");
  },

  // Webcam interactive simulation controller
  webcam: {
    unlockDashboard() {
      const locked = document.getElementById("webcam-locked");
      const dashboard = document.getElementById("webcam-dashboard");
      if (locked) locked.style.display = "none";
      if (dashboard) dashboard.style.display = "block";
    },

    lockDashboard() {
      const locked = document.getElementById("webcam-locked");
      const dashboard = document.getElementById("webcam-dashboard");
      if (locked) locked.style.display = "flex";
      if (dashboard) dashboard.style.display = "none";
    },

    switchRoom(roomId) {
      app.state.activeRoom = roomId;

      // Deactivate all camera selector cards
      const cards = document.querySelectorAll(".camera-card");
      cards.forEach(card => card.classList.remove("active-card"));

      // Activate clicked card
      const activeCard = document.getElementById(`cam-card-${roomId}`);
      if (activeCard) activeCard.classList.add("active-card");

      // Switch main viewports
      const canvases = document.querySelectorAll(".class-canvas");
      canvases.forEach(canvas => canvas.style.display = "none");

      let realRoomNum = roomId.split('-')[1];
      const targetCanvas = document.getElementById(`canvas-${roomId}`);
      if (targetCanvas) targetCanvas.style.display = "flex";

      // Update room label
      const indicator = document.getElementById("feed-room-indicator");
      if (indicator) {
        const labels = {
          "room-1": "Clase 1: Toddlers (Phonics & Songs)",
          "room-2": "Clase 2: Storytellers (Story Time)",
          "room-3": "Clase 3: Artists (Crafts & Arts)"
        };
        indicator.textContent = labels[roomId] || "Streaming Feed";
      }

      app.showToast(`Feed cambiado a Aula ${realRoomNum} 🎥`, "success");
    },

    toggleAudio() {
      app.state.isAudioMuted = !app.state.isAudioMuted;
      const audioBtn = document.getElementById("webcam-audio-toggle");
      if (audioBtn) {
        if (app.state.isAudioMuted) {
          audioBtn.innerHTML = "🔇";
          audioBtn.title = "Escuchar Aula";
          app.showToast("Sonido silenciado", "success");
        } else {
          audioBtn.innerHTML = "🔊";
          audioBtn.title = "Silenciar Aula";
          app.showToast("🔊 Sonido ambiental del aula conectado (Simulación)", "success");
        }
      }
    },

    capture() {
      app.showToast("📸 Capturando momento mágico...", "success");
      
      // Let's create a beautiful, downloadable canvas frame of the active room feed!
      // This is an incredible high-fidelity detail that will wow the user.
      setTimeout(() => {
        try {
          const canvasElement = document.createElement("canvas");
          canvasElement.width = 640;
          canvasElement.height = 360;
          const ctx = canvasElement.getContext("2d");

          // Draw backdrop depending on the active room
          const gradients = {
            "room-1": ["#b3f6d8", "#85e9be"],
            "room-2": ["#ffeed1", "#ffdf9e"],
            "room-3": ["#ece9ff", "#c4bbff"]
          };
          const colors = gradients[app.state.activeRoom] || ["#7868e6", "#5c4dbd"];
          
          const grad = ctx.createLinearGradient(0, 0, 0, 360);
          grad.addColorStop(0, colors[0]);
          grad.addColorStop(1, colors[1]);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 640, 360);

          // Draw a stylized polaroid frame
          ctx.fillStyle = "rgba(255,255,255,0.95)";
          ctx.fillRect(20, 20, 600, 320);

          // Draw blackboard mockup
          ctx.fillStyle = "#1e392a";
          ctx.fillRect(200, 50, 240, 110);
          ctx.lineWidth = 6;
          ctx.strokeStyle = "#8B4513";
          ctx.strokeRect(200, 50, 240, 110);

          // Blackboard text
          ctx.fillStyle = "#ffd166";
          ctx.font = "bold 14px 'Fredoka', Arial";
          ctx.textAlign = "center";
          
          let titleText = "ABC PHONICS 🍎";
          let bodyText = "A is for Apple!";
          if (app.state.activeRoom === "room-2") {
            titleText = "STORY TIME 📚";
            bodyText = "The Magic Forest";
          } else if (app.state.activeRoom === "room-3") {
            titleText = "CRAFTS & ART 🎨";
            bodyText = "Paper Origami";
          }

          ctx.fillText(titleText, 320, 85);
          ctx.fillStyle = "#ffffff";
          ctx.font = "18px Arial";
          ctx.fillText(bodyText, 320, 120);

          // Draw Kid Characters
          ctx.font = "70px Arial";
          ctx.fillText("👦", 130, 260); // Kid left
          ctx.fillText("👧", 510, 260); // Kid right
          ctx.fillText("👩‍🏫", 320, 270); // Teacher

          // Draw security metadata overlay
          ctx.fillStyle = "rgba(0,0,0,0.6)";
          ctx.fillRect(30, 30, 130, 30);
          ctx.fillStyle = "#ff5e7e";
          ctx.beginPath();
          ctx.arc(45, 45, 5, 0, 2 * Math.PI);
          ctx.fill();
          
          ctx.fillStyle = "#ffffff";
          ctx.font = "11px Courier New";
          ctx.textAlign = "left";
          ctx.fillText("REC LIVE", 55, 48);

          // Add branding watermark
          ctx.fillStyle = "#7868e6";
          ctx.font = "bold 14px 'Fredoka', Arial";
          ctx.textAlign = "right";
          ctx.fillText(`${app.state.academyName} Photo Frame 📸`, 590, 325);

          // Timestamp
          const now = new Date();
          ctx.fillStyle = "#8d99ae";
          ctx.font = "10px Arial";
          ctx.textAlign = "left";
          ctx.fillText(now.toLocaleString(), 35, 325);

          // Download Action
          const url = canvasElement.toDataURL("image/png");
          const downloadAnchor = document.createElement("a");
          downloadAnchor.href = url;
          downloadAnchor.download = `magic-english-moment-${app.state.activeRoom}-${Date.now()}.png`;
          document.body.appendChild(downloadAnchor);
          downloadAnchor.click();
          document.body.removeChild(downloadAnchor);

          app.showToast("🎉 ¡Foto guardada exitosamente en Descargas!", "success");
        } catch (e) {
          console.error("Failed to generate simulated webcam photo frame download", e);
          app.showToast("Error al guardar la foto 😢", "error");
        }
      }, 800);
    },

    toggleRealCam() {
      const videoEl = document.getElementById("real-webcam-video");
      const camBtn = document.getElementById("webcam-realcam-toggle");
      const viewport = document.getElementById("feed-canvas-viewport");

      if (!videoEl) return;

      // If real cam is already showing → turn it off
      if (videoEl.style.display !== "none") {
        // Stop all tracks
        if (videoEl.srcObject) {
          videoEl.srcObject.getTracks().forEach(track => track.stop());
          videoEl.srcObject = null;
        }
        videoEl.style.display = "none";
        if (viewport) viewport.style.opacity = "1";
        if (camBtn) { camBtn.title = "Activar Mi Cámara"; camBtn.style.background = ""; }
        app.showToast("📷 Cámara desactivada", "success");
        return;
      }

      // Request camera permission
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        app.showToast("❌ Tu navegador no soporta acceso a la cámara.", "error");
        return;
      }

      navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        .then(stream => {
          videoEl.srcObject = stream;
          videoEl.style.display = "block";
          if (viewport) viewport.style.opacity = "0.15";
          if (camBtn) {
            camBtn.title = "Desactivar Cámara";
            camBtn.style.background = "rgba(255,94,126,0.85)";
          }
          app.showToast("📷 ¡Cámara activada en vivo!", "success");
        })
        .catch(err => {
          console.error("Webcam access denied:", err);
          if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
            app.showToast("🔒 Permiso de cámara denegado. Permite el acceso en tu navegador.", "error");
          } else if (err.name === "NotFoundError") {
            app.showToast("🔌 No se encontró ninguna cámara conectada.", "error");
          } else {
            app.showToast("❌ No se pudo activar la cámara: " + err.message, "error");
          }
        });
    },

    fullscreen() {
      const feedPlayer = document.getElementById("webcam-feed-player");
      if (!feedPlayer) return;

      if (!app.state.webcamFullscreen) {
        // Go fullscreen mockup
        if (feedPlayer.requestFullscreen) {
          feedPlayer.requestFullscreen();
        } else if (feedPlayer.webkitRequestFullscreen) {
          feedPlayer.webkitRequestFullscreen();
        }
        app.state.webcamFullscreen = true;
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
        app.state.webcamFullscreen = false;
      }
    }
  },

  // Dynamic Landing Page Image Carousel Manager
  carousel: {
    render() {
      const slidesWrapper = document.getElementById("carousel-slides-wrapper");
      const dotsContainer = document.getElementById("carousel-dots-container");
      
      if (!slidesWrapper || !dotsContainer) return;

      slidesWrapper.innerHTML = "";
      dotsContainer.innerHTML = "";

      if (app.state.carouselSlides.length === 0) {
        slidesWrapper.innerHTML = `
          <div class="carousel-slide active" style="background:#7868e6; display:flex; justify-content:center; align-items:center; color:white;">
            <h3>No hay imágenes configuradas</h3>
          </div>
        `;
        return;
      }

      app.state.carouselSlides.forEach((slide, idx) => {
        // Render slide div
        const slideDiv = document.createElement("div");
        slideDiv.className = `carousel-slide ${idx === app.state.carouselIndex ? 'active' : ''}`;
        slideDiv.id = `carousel-slide-idx-${idx}`;
        slideDiv.innerHTML = `
          <img src="${slide.image}" class="carousel-img" alt="${slide.title}">
          <div class="carousel-caption">
            <h3>${slide.title}</h3>
            <p>${slide.subtitle}</p>
          </div>
        `;
        slidesWrapper.appendChild(slideDiv);

        // Render carousel dots
        const dotSpan = document.createElement("span");
        dotSpan.className = `carousel-dot ${idx === app.state.carouselIndex ? 'active' : ''}`;
        dotSpan.onclick = () => app.carousel.goTo(idx);
        dotsContainer.appendChild(dotSpan);
      });
    },

    showSlide(idx) {
      const slides = document.querySelectorAll(".carousel-slide");
      const dots = document.querySelectorAll(".carousel-dot");

      if (slides.length === 0) return;

      // Circular wrap indexing
      if (idx >= slides.length) {
        app.state.carouselIndex = 0;
      } else if (idx < 0) {
        app.state.carouselIndex = slides.length - 1;
      } else {
        app.state.carouselIndex = idx;
      }

      // Toggle active states
      slides.forEach((slide, i) => {
        if (i === app.state.carouselIndex) {
          slide.classList.add("active");
        } else {
          slide.classList.remove("active");
        }
      });

      dots.forEach((dot, i) => {
        if (i === app.state.carouselIndex) {
          dot.classList.add("active");
        } else {
          dot.classList.remove("active");
        }
      });
    },

    next() {
      this.showSlide(app.state.carouselIndex + 1);
      this.resetAutoPlay();
    },

    prev() {
      this.showSlide(app.state.carouselIndex - 1);
      this.resetAutoPlay();
    },

    goTo(idx) {
      this.showSlide(idx);
      this.resetAutoPlay();
    },

    startAutoPlay() {
      this.carouselInterval = setInterval(() => {
        app.carousel.showSlide(app.state.carouselIndex + 1);
      }, 5000);
    },

    resetAutoPlay() {
      clearInterval(this.carouselInterval);
      this.startAutoPlay();
    }
  },

  // App Customizer / Administration panel logic
  admin: {
    // Handle Passcode verification to enter private admin panel
    handlePasscode(e) {
      e.preventDefault();
      const passcode = document.getElementById("admin-passcode").value;

      // Passcode checks: admin or admin123
      if (passcode === "admin123" || passcode === "admin") {
        app.state.isAdminLogged = true;
        sessionStorage.setItem("magic_english_admin_logged", "true");
        
        document.getElementById("admin-gate-locked").style.display = "none";
        document.getElementById("admin-panel-dashboard").style.display = "block";
        
        app.showToast("🔓 Acceso de Administrador Concedido", "success");
        
        // Reset passcode input
        document.getElementById("admin-passcode").value = "";
      } else {
        app.showToast("Contraseña de administrador incorrecta. 🛑", "error");
        document.getElementById("admin-passcode").focus();
      }
    },

    // Securely Lock Panel / Logout Admin
    lockPanel() {
      app.state.isAdminLogged = false;
      sessionStorage.removeItem("magic_english_admin_logged");
      
      document.getElementById("admin-gate-locked").style.display = "flex";
      document.getElementById("admin-panel-dashboard").style.display = "none";
      
      app.showToast("Sesión de administrador cerrada exitosamente 🔒", "success");
      app.navigateTo("home");
    },

    switchTab(tabId) {
      // Toggle side-menu active state
      const menuItems = document.querySelectorAll(".admin-menu-item");
      menuItems.forEach(item => item.classList.remove("active-menu"));
      
      const targetMenu = document.getElementById(`admin-menu-${tabId}`);
      if (targetMenu) targetMenu.classList.add("active-menu");

      // Hide all subviews
      const subviews = document.querySelectorAll(".admin-subview");
      subviews.forEach(sub => sub.style.display = "none");

      // Show selected subview
      const targetSub = document.getElementById(`admin-subview-${tabId}`);
      if (targetSub) targetSub.style.display = "block";
    },

    // Save general variables
    saveGeneralSettings() {
      const title = document.getElementById("admin-welcome-title").value.trim();
      const desc = document.getElementById("admin-welcome-desc").value.trim();
      const logo = document.getElementById("admin-welcome-emoji").value.trim();
      const showB = document.getElementById("admin-toggle-banner").checked;
      const bText = document.getElementById("admin-banner-text").value.trim();
      const acadName = document.getElementById("admin-academy-name").value.trim();

      if (!acadName || !title) {
        app.showToast("El Nombre y Título son requeridos. ⚠️", "error");
        return;
      }

      app.state.academyName = acadName;
      app.state.logoEmoji = logo;
      app.state.welcomeTitle = title;
      app.state.welcomeDesc = desc;
      app.state.showBanner = showB;
      app.state.bannerText = bText;

      app.saveStateToStorage();
      app.renderDynamicContent();
      app.showToast("Configuración general guardada exitosamente 🌈", "success");
    },

    // Save location details and update interactive map position in real-time
    saveLocationSettings() {
      const address = document.getElementById("admin-location-address").value.trim();
      const contact = document.getElementById("admin-location-contact").value.trim();
      const hours = document.getElementById("admin-location-hours").value.trim();
      const latVal = document.getElementById("admin-location-lat").value;
      const lngVal = document.getElementById("admin-location-lng").value;

      if (!address || !contact || !hours || !latVal || !lngVal) {
        app.showToast("Todos los campos de la ubicación son requeridos. ⚠️", "error");
        return;
      }

      const newLat = parseFloat(latVal);
      const newLng = parseFloat(lngVal);

      if (isNaN(newLat) || isNaN(newLng)) {
        app.showToast("Coordenadas inválidas. Deben ser números válidos. 🛑", "error");
        return;
      }

      app.state.address = address;
      app.state.contact = contact;
      app.state.hours = hours;
      app.state.mapCoords = [newLat, newLng];

      app.saveStateToStorage();
      app.renderDynamicContent();

      // Update Google Maps embed with new coordinates
      app.state.mapInitialized = false;
      app.initGoogleMap();

      app.showToast("Ubicación y mapa actualizados con éxito 📍", "success");
    },

    // Manage Carousel list
    renderCarouselList() {
      const list = document.getElementById("admin-carousel-list");
      if (!list) return;

      list.innerHTML = "";

      if (app.state.carouselSlides.length === 0) {
        list.innerHTML = `<p style="color:var(--text-light); text-align:center;">No hay diapositivas. Agrega una nueva.</p>`;
        return;
      }

      app.state.carouselSlides.forEach((slide, index) => {
        const itemDiv = document.createElement("div");
        itemDiv.className = "admin-slide-item";
        itemDiv.innerHTML = `
          <img src="${slide.image}" class="admin-slide-thumb" alt="${slide.title}">
          <div class="admin-slide-info">
            <h5>${slide.title}</h5>
            <p>${slide.subtitle}</p>
          </div>
          <button class="admin-action-btn" onclick="app.admin.deleteSlide(${slide.id})" title="Eliminar Imagen">🗑️</button>
        `;
        list.appendChild(itemDiv);
      });
    },

    openAddSlideModal() {
      // Prompt modal styled dialog for kid academy
      const imgUrl = prompt("Ingresa el enlace URL de la nueva imagen:");
      if (!imgUrl) return;

      const title = prompt("Ingresa el título para la diapositiva:", "Clase Divertida");
      if (title === null) return;

      const subtitle = prompt("Ingresa una descripción corta:", "Aprende jugando con profesores nativos");
      if (subtitle === null) return;

      const newId = app.state.carouselSlides.length > 0 
        ? Math.max(...app.state.carouselSlides.map(s => s.id)) + 1 
        : 1;

      app.state.carouselSlides.push({ id: newId, image: imgUrl, title, subtitle });
      app.saveStateToStorage();
      app.renderDynamicContent();
      app.showToast("¡Nueva imagen agregada al carrusel! 🖼️", "success");
    },

    deleteSlide(id) {
      if (confirm("¿Estás seguro de que deseas eliminar esta imagen del carrusel?")) {
        app.state.carouselSlides = app.state.carouselSlides.filter(s => s.id !== id);
        app.saveStateToStorage();
        app.renderDynamicContent();
        app.showToast("Imagen eliminada del carrusel", "success");
      }
    },

    // Manage Schedules
    renderSchedules() {
      const wrapper = document.getElementById("admin-schedule-rows-wrapper");
      if (!wrapper) return;

      wrapper.innerHTML = "";

      app.state.schedules.forEach((sched, index) => {
        const row = document.createElement("div");
        row.className = "schedule-row";
        row.innerHTML = `
          <input type="text" class="form-control" style="padding:8px 12px; font-size:0.9rem;" value="${sched.name}" id="sched-name-${sched.id}">
          <input type="text" class="form-control" style="padding:8px 12px; font-size:0.9rem;" value="${sched.days}" id="sched-days-${sched.id}">
          <input type="text" class="form-control" style="padding:8px 12px; font-size:0.9rem;" value="${sched.time}" id="sched-time-${sched.id}">
          <button class="admin-action-btn" onclick="app.admin.deleteSchedule(${sched.id})" style="justify-self: center;" title="Eliminar Horario">🗑️</button>
        `;
        wrapper.appendChild(row);
      });

      // Append row to add new class
      const addRow = document.createElement("div");
      addRow.className = "schedule-row";
      addRow.style.border = "2px dashed var(--primary-magic-light)";
      addRow.innerHTML = `
        <input type="text" class="form-control" style="padding:8px 12px; font-size:0.9rem;" placeholder="Nueva Clase (Edad)" id="new-sched-name">
        <input type="text" class="form-control" style="padding:8px 12px; font-size:0.9rem;" placeholder="Ej. Lunes a Viernes" id="new-sched-days">
        <input type="text" class="form-control" style="padding:8px 12px; font-size:0.9rem;" placeholder="Ej. 15:00 - 16:30" id="new-sched-time">
        <button class="btn btn-secondary" style="padding:8px; font-size:0.9rem; border-radius:8px; box-shadow:none; justify-self: stretch;" onclick="app.admin.addSchedule()">+ Añadir</button>
      `;
      wrapper.appendChild(addRow);
    },

    saveSchedules() {
      let valid = true;
      const updatedSchedules = app.state.schedules.map(sched => {
        const nameVal = document.getElementById(`sched-name-${sched.id}`).value.trim();
        const daysVal = document.getElementById(`sched-days-${sched.id}`).value.trim();
        const timeVal = document.getElementById(`sched-time-${sched.id}`).value.trim();

        if (!nameVal || !daysVal || !timeVal) {
          valid = false;
        }

        return { id: sched.id, name: nameVal, days: daysVal, time: timeVal };
      });

      if (!valid) {
        app.showToast("Todos los campos de horarios son obligatorios. ⚠️", "error");
        return;
      }

      app.state.schedules = updatedSchedules;
      app.saveStateToStorage();
      app.showToast("¡Calendario escolar actualizado! 📅", "success");
      this.renderSchedules();
    },

    addSchedule() {
      const name = document.getElementById("new-sched-name").value.trim();
      const days = document.getElementById("new-sched-days").value.trim();
      const time = document.getElementById("new-sched-time").value.trim();

      if (!name || !days || !time) {
        app.showToast("Por favor llena los campos para la nueva clase", "error");
        return;
      }

      const newId = app.state.schedules.length > 0 
        ? Math.max(...app.state.schedules.map(s => s.id)) + 1 
        : 1;

      app.state.schedules.push({ id: newId, name, days, time });
      app.saveStateToStorage();
      app.showToast("Nueva clase agregada al calendario escolar", "success");
      this.renderSchedules();
    },

    deleteSchedule(id) {
      if (confirm("¿Seguro de que deseas eliminar este horario de clases?")) {
        app.state.schedules = app.state.schedules.filter(s => s.id !== id);
        app.saveStateToStorage();
        app.showToast("Horario eliminado del calendario escolar", "success");
        this.renderSchedules();
      }
    },

    // Registered Users panel
    renderUsersTable() {
      const tableBody = document.getElementById("admin-users-table-body");
      if (!tableBody) return;

      tableBody.innerHTML = "";

      if (app.state.registeredUsers.length === 0) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="4" style="text-align:center; color:var(--text-light);">No hay padres de familia registrados todavía.</td>
          </tr>
        `;
        return;
      }

      app.state.registeredUsers.forEach((user, idx) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${user.name}</strong></td>
          <td>👦 ${user.child}</td>
          <td><code>${user.email}</code></td>
          <td>
            <button class="admin-action-btn" onclick="app.admin.deleteUser('${user.email}')" title="Eliminar Registro">🗑️</button>
          </td>
        `;
        tableBody.appendChild(tr);
      });
    },

    deleteUser(email) {
      if (confirm(`¿Deseas eliminar el acceso para la cuenta vinculada a ${email}?`)) {
        // If they delete current user, force log out
        if (app.state.currentUser && app.state.currentUser.email === email) {
          app.logout();
        }

        app.state.registeredUsers = app.state.registeredUsers.filter(u => u.email !== email);
        localStorage.setItem("magic_english_users", JSON.stringify(app.state.registeredUsers));
        
        this.renderUsersTable();
        app.showToast("Cuenta de padre eliminada exitosamente", "success");
      }
    },

    clearMockUsers() {
      if (confirm("¿Estás seguro de que deseas limpiar la base de datos de usuarios registrados? Se cerrará la sesión activa.")) {
        app.logout();
        app.state.registeredUsers = [];
        localStorage.setItem("magic_english_users", JSON.stringify([]));
        this.renderUsersTable();
        app.showToast("Base de datos limpia", "success");
      }
    }
  },

  // =========================================
  // MÓDULO REPRODUCTOR MÚSICA INFANTIL FRANCESA
  // =========================================
  music: {
    isPlaying: false,
    isMuted: false,
    isExpanded: true,
    currentIndex: 0,

    // Canciones infantiles francesas con video IDs de YouTube
    songs: [
      { title: "Frère Jacques",         videoId: "FKjBFkSLPmo", emoji: "🔔" },
      { title: "Promenons-nous",         videoId: "7pS_gVTxkk0", emoji: "🌲" },
      { title: "Alouette",              videoId: "eNi7YKlvQ_c", emoji: "🐦" },
      { title: "Au Clair de la Lune",   videoId: "SbL2QRqj7Zg", emoji: "🌙" },
      { title: "Savez-vous planter",    videoId: "qUkL9dELXAI", emoji: "🌿" },
      { title: "Il était un petit navire", videoId: "Bn00VsTvAto", emoji: "⛵" },
      { title: "Meunier tu dors",       videoId: "mI1LpKoTZx0", emoji: "💤" },
    ],

    init() {
      this.renderSongList();
      this.updateNowPlaying();
    },

    renderSongList() {
      const list = document.getElementById("music-song-list");
      if (!list) return;
      list.innerHTML = "";
      this.songs.forEach((song, idx) => {
        const item = document.createElement("div");
        item.className = `music-song-item ${idx === this.currentIndex ? "active-song" : ""}`;
        item.id = `music-song-${idx}`;
        item.onclick = () => app.music.selectSong(idx);
        item.innerHTML = `
          <span class="music-song-flag">${song.emoji}</span>
          <span class="music-song-name">${song.title}</span>
          <span class="music-song-playing-icon">▶</span>
        `;
        list.appendChild(item);
      });
    },

    selectSong(idx) {
      this.currentIndex = idx;
      this.renderSongList();
      this.updateNowPlaying();
      if (this.isPlaying) {
        this.loadAndPlay();
      }
    },

    togglePlay() {
      this.isPlaying = !this.isPlaying;
      const btn = document.getElementById("music-play-btn");
      if (this.isPlaying) {
        if (btn) btn.textContent = "⏸";
        this.loadAndPlay();
        app.showToast(`🎵 ${this.songs[this.currentIndex].title}`, "success");
      } else {
        if (btn) btn.textContent = "▶";
        this.pause();
      }
    },

    loadAndPlay() {
      const container = document.getElementById("music-youtube-container");
      const iframe = document.getElementById("music-youtube-iframe");
      if (!iframe) return;

      const song = this.songs[this.currentIndex];
      // autoplay=1, mute depende del estado
      const muteParam = this.isMuted ? 1 : 0;
      iframe.src = `https://www.youtube.com/embed/${song.videoId}?autoplay=1&mute=${muteParam}&controls=0&loop=1&playlist=${song.videoId}&modestbranding=1&rel=0`;
      if (container) container.style.display = "block";
    },

    pause() {
      const iframe = document.getElementById("music-youtube-iframe");
      // Stop playback by resetting src
      if (iframe) {
        const currentSrc = iframe.src;
        iframe.src = currentSrc.replace("autoplay=1", "autoplay=0");
      }
    },

    next() {
      this.currentIndex = (this.currentIndex + 1) % this.songs.length;
      this.renderSongList();
      this.updateNowPlaying();
      if (this.isPlaying) this.loadAndPlay();
      app.showToast(`⏭ ${this.songs[this.currentIndex].title}`, "success");
    },

    prev() {
      this.currentIndex = (this.currentIndex - 1 + this.songs.length) % this.songs.length;
      this.renderSongList();
      this.updateNowPlaying();
      if (this.isPlaying) this.loadAndPlay();
      app.showToast(`⏮ ${this.songs[this.currentIndex].title}`, "success");
    },

    toggleMute() {
      this.isMuted = !this.isMuted;
      const btn = document.getElementById("music-mute-btn");
      if (btn) btn.textContent = this.isMuted ? "🔇" : "🔊";
      if (this.isPlaying) this.loadAndPlay();
      app.showToast(this.isMuted ? "🔇 Silenciado" : "🔊 Con sonido", "success");
    },

    toggleExpand() {
      this.isExpanded = !this.isExpanded;
      const body = document.getElementById("music-player-body");
      const btn = document.getElementById("music-expand-btn");
      if (body) body.classList.toggle("collapsed", !this.isExpanded);
      if (btn) btn.textContent = this.isExpanded ? "▲" : "▼";
    },

    updateNowPlaying() {
      const title = document.getElementById("music-current-title");
      if (title) title.textContent = this.songs[this.currentIndex].title;
    }
  },

  // Beautiful Toast alert overlay
  showToast(message, type = "info") {
    const toastWrapper = document.getElementById("toast-wrapper");
    if (!toastWrapper) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    // Choose icon depending on alert type
    let emoji = "💡";
    if (type === "success") emoji = "✨";
    if (type === "error") emoji = "💥";

    toast.innerHTML = `<span>${emoji}</span><span>${message}</span>`;
    toastWrapper.appendChild(toast);

    // Slide out after 3.5s
    setTimeout(() => {
      toast.style.animation = "fade-in 0.3s ease-out reverse forwards";
      setTimeout(() => {
        if (toastWrapper.contains(toast)) {
          toastWrapper.removeChild(toast);
        }
      }, 300);
    }, 3500);
  }
};

// Start application when DOM loads
window.addEventListener("DOMContentLoaded", () => {
  app.init();
  app.music.init();
});
