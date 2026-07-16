// Đợi DOM load xong
document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. SETUP UI ANIMATIONS (GSAP) ---
    const introScreen = document.getElementById('intro-screen');
    const letterScreen = document.getElementById('letter-screen');
    const envelopeBtn = document.getElementById('envelope-btn');
    const flapGroup = document.getElementById('flap-group');
    const seal = document.getElementById('seal');
    const letterBox = document.getElementById('letter-box');
    const giftBtn = document.getElementById('gift-btn');
    
    // New Question Elements
    const yesBtn = document.getElementById('yes-btn');
    const noBtn = document.getElementById('no-btn');
    const questionText = document.getElementById('question-text');
    let noHoverCount = 0;
    
    const uiLayer = document.getElementById('ui-layer');
    const spaceInstruction = document.getElementById('space-instruction');
    const backBtn = document.getElementById('back-btn');

    // Float animation for envelope
    gsap.to(envelopeBtn, {
        y: -20,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    });

    // Heartbeat for seal
    gsap.to(seal, {
        scale: 1.2,
        duration: 0.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    });

    // Envelope click event
    envelopeBtn.addEventListener('click', () => {
        // Kill float animation
        gsap.killTweensOf(envelopeBtn);
        
        let tl = gsap.timeline();

        // 1. Open flap and pop seal
        tl.to(seal, { scale: 1.5, opacity: 0, duration: 0.3, transformOrigin: "center" }, 0)
          .to(flapGroup, { scaleY: -1, duration: 0.5, ease: "power2.inOut" }, 0)
        // 2. Letter slides up out of the envelope
          .to('#letter-paper', { y: -80, duration: 0.6, ease: "power2.out" }, "+=0.1")
        // 3. Envelope fades out (fade elements instead of introScreen to keep blur background)
          .to([envelopeBtn, '.click-instruction', '.floating-hearts'], { opacity: 0, duration: 0.5 }, "+=0.2")
        // 4. Switch active screens
          .call(() => {
              introScreen.classList.remove('active');
              introScreen.classList.add('hidden');
              letterScreen.classList.remove('hidden');
              letterScreen.classList.add('active');
          })
        // 5. Letter container pops up
          .fromTo(letterBox, 
              { scale: 0, rotation: -10, opacity: 0 }, 
              { scale: 1, rotation: 0, opacity: 1, duration: 0.8, ease: "back.out(1.2)",
                onComplete: () => {
                    letterOpenTime = Date.now();
                    startTypewriterEffect();
                }
              }
          );
    });

    // --- TYPEWRITER EFFECT SETUP ---
    // Temporarily show letterScreen to calculate correct heights
    letterScreen.classList.remove('hidden');
    letterScreen.style.visibility = 'hidden';
    letterScreen.style.display = 'flex';

    const letterParas = document.querySelectorAll('.letter-content h1, .letter-content p:not(.letter-signature)');
    const originalTexts = Array.from(letterParas).map(p => p.innerHTML);
    letterParas.forEach(p => {
        p.style.minHeight = p.offsetHeight + "px"; // Giữ nguyên chiều cao để không bị giật layout
        p.innerHTML = '';
    });

    // Restore hidden state
    letterScreen.style.display = '';
    letterScreen.style.visibility = '';
    letterScreen.classList.add('hidden');
    
    // Ẩn các phần tử xuất hiện sau cùng
    const signature = document.querySelector('.letter-signature');
    gsap.set([signature, giftBtn], { opacity: 0 });

    let typeAudioCtx;
    function playTypingSound() {
        if (!typeAudioCtx) typeAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (typeAudioCtx.state === 'suspended') typeAudioCtx.resume();
        
        const osc = typeAudioCtx.createOscillator();
        const gainNode = typeAudioCtx.createGain();
        
        // Giả lập tiếng Blue Switch: Crisp, high-pitched click
        osc.type = 'triangle';
        
        // Randomize pitch slightly to sound like different keys
        const startFreq = 1000 + Math.random() * 500; 
        
        // Drop frequency incredibly fast for a sharp click
        osc.frequency.setValueAtTime(startFreq, typeAudioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, typeAudioCtx.currentTime + 0.015);
        
        // Very fast decay for the crispness
        gainNode.gain.setValueAtTime(0.05, typeAudioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, typeAudioCtx.currentTime + 0.015);
        
        osc.connect(gainNode);
        gainNode.connect(typeAudioCtx.destination);
        osc.start();
        osc.stop(typeAudioCtx.currentTime + 0.015);
    }

    function typeWriter(element, html, index = 0, speed = 25, callback) {
        if (index === 0) element.innerHTML = '';
        if (index < html.length) {
            if (html.charAt(index) === '<') {
                const endTag = html.indexOf('>', index);
                if (endTag !== -1) {
                    element.innerHTML += html.substring(index, endTag + 1);
                    index = endTag + 1;
                }
            } else {
                const char = html.charAt(index);
                element.innerHTML += char;
                if (char.trim() !== '') playTypingSound();
                index++;
            }
            setTimeout(() => typeWriter(element, html, index, speed, callback), speed);
        } else if (callback) {
            callback();
        }
    }

    function startTypewriterEffect() {
        let currentPara = 0;
        function typeNextPara() {
            if (currentPara < letterParas.length) {
                typeWriter(letterParas[currentPara], originalTexts[currentPara], 0, 30, () => {
                    currentPara++;
                    typeNextPara();
                });
            } else {
                // Khi gõ xong, hiện chữ ký và hộp quà
                gsap.to([signature, giftBtn], { opacity: 1, duration: 1, stagger: 0.5 });
            }
        }
        typeNextPara();
    }

    // --- YES/NO BUTTON LOGIC ---
    let dodgeTimerStarted = false;
    let letterOpenTime = Date.now(); // Fallback
    
    // Dodging "No" Button (trigger on hover and click for safety)
    const dodgeAction = () => {
        noHoverCount++;
        
        // Bắt đầu đếm ngược 20s kể từ lần đầu tiên bị rê chuột vào
        if (!dodgeTimerStarted) {
            dodgeTimerStarted = true;
            setTimeout(() => {
                // Sau 20s nút Không tự động bỏ cuộc và biến mất
                gsap.to(noBtn, {
                    scale: 0, 
                    opacity: 0, 
                    duration: 0.5, 
                    ease: "back.in(2)",
                    onComplete: () => {
                        noBtn.style.display = 'none';
                        // Có thể đổi text để trêu xíu
                        questionText.innerText = "Trốn mất tiêu rồi! Giờ saooo 😜";
                    }
                });
            }, 15000); // 15 giây
        }

        // Di chuyển nút Hông lung tung xung quanh khu vực câu hỏi
        let randomX, randomY;
        do {
            randomX = (Math.random() - 0.5) * 300; // -150 to 150
            randomY = (Math.random() - 0.5) * 200; // -100 to 100
        } while (Math.abs(randomX) < 80 && Math.abs(randomY) < 50); // Tránh xa chuột 1 chút

        gsap.to(noBtn, {
            x: randomX,
            y: randomY,
            duration: 0.15,
            ease: "power2.out",
            overwrite: "auto"
        });
    };

    const letterContent = document.querySelector('.letter-content');
    const questionSection = document.getElementById('question-section');

    // Gift Button Click -> Show Question
    giftBtn.addEventListener('click', () => {
        gsap.to([giftBtn, letterContent], {
            opacity: 0,
            y: -20,
            duration: 0.5,
            onComplete: () => {
                giftBtn.style.display = 'none';
                letterContent.style.display = 'none';
                
                questionSection.style.display = 'block';
                gsap.fromTo(questionSection, 
                    { opacity: 0, scale: 0.8 }, 
                    { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.5)" }
                );
            }
        });
    });

    noBtn.addEventListener('mouseenter', dodgeAction);
    noBtn.addEventListener('click', dodgeAction);

    // "Yes" Button Click -> Go to 3D Space
    yesBtn.addEventListener('click', () => {
        // Luôn luôn có hiệu ứng Heart Burst để chúc mừng
        createHeartBurst(yesBtn);

        const timePassed = Date.now() - letterOpenTime;

        if (timePassed > 10000) {
            // Sau 10s (chắc là bị nút Không hành hạ)
            questionText.innerText = "Bạn nhỏ giờ mới chịu haaa 😜";
            gsap.from(questionText, {scale: 0.8, opacity: 0, duration: 0.5, ease: "back.out(2)"});
        } else {
            // Bấm ngay lập tức (dưới 10s)
            questionText.innerText = "Ngại quá iii 💖";
            gsap.fromTo(questionText, {scale: 0.5, rotation: -10}, {scale: 1.2, rotation: 0, color: '#ff1493', duration: 0.8, ease: "elastic.out(1, 0.3)"});
        }
        
        // Wait slightly longer for effect to play, then transition
        setTimeout(transitionToSpace, 2000);

        // Phát nhạc
        const bgm = document.getElementById('bgm');
        if (bgm) {
            bgm.volume = 0.5;
            bgm.play().catch(e => console.log("Audio autoplay blocked:", e));

            // KHỞI TẠO WEB AUDIO API (Audio Visualizer)
            if (!isAudioInitialized) {
                try {
                    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                    analyser = audioCtx.createAnalyser();
                    const source = audioCtx.createMediaElementSource(bgm);
                    source.connect(analyser);
                    analyser.connect(audioCtx.destination);
                    
                    analyser.fftSize = 256;
                    const bufferLength = analyser.frequencyBinCount;
                    dataArray = new Uint8Array(bufferLength);
                    
                    isAudioInitialized = true;
                } catch (e) {
                    console.error("Audio Context initialization failed:", e);
                }
            } else if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
        }
    });

    // --- MUSIC BUTTON LOGIC ---
    const musicBtn = document.getElementById('music-btn');
    const bgm = document.getElementById('bgm');
    const musicPlayIcon = document.getElementById('music-play');
    const musicPauseIcon = document.getElementById('music-pause');
    let isMusicPlaying = true;

    musicBtn.addEventListener('click', () => {
        if (!bgm) return;
        if (isMusicPlaying) {
            bgm.pause();
            musicPlayIcon.classList.remove('hidden');
            musicPauseIcon.classList.add('hidden');
            musicBtn.classList.add('paused');
        } else {
            bgm.play();
            musicPlayIcon.classList.add('hidden');
            musicPauseIcon.classList.remove('hidden');
            musicBtn.classList.remove('paused');
        }
        isMusicPlaying = !isMusicPlaying;
    });

    function createHeartBurst(element) {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        for (let i = 0; i < 30; i++) {
            const heart = document.createElement('div');
            heart.innerText = '❤️';
            heart.style.position = 'fixed';
            heart.style.left = centerX + 'px';
            heart.style.top = centerY + 'px';
            heart.style.fontSize = (Math.random() * 20 + 10) + 'px';
            heart.style.pointerEvents = 'none';
            heart.style.zIndex = '9999';
            document.body.appendChild(heart);

            const angle = Math.random() * Math.PI * 2;
            const velocity = 100 + Math.random() * 150;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity - 100; // slightly upward

            gsap.to(heart, {
                x: tx,
                y: ty,
                rotation: Math.random() * 360,
                opacity: 0,
                duration: 1 + Math.random(),
                ease: "power2.out",
                onComplete: () => heart.remove()
            });
        }
    }

    // Hiệu ứng mưa trái tim rơi vĩnh viễn như hoa anh đào
    let fallingHeartsInterval;
    function createFallingHearts() {
        if (fallingHeartsInterval) return; // Tránh tạo nhiều interval
        
        fallingHeartsInterval = setInterval(() => {
            const heart = document.createElement('div');
            // Randomize heart styles
            const hearts = ['❤️', '💖', '💕', '🌸', '✨'];
            heart.innerText = hearts[Math.floor(Math.random() * hearts.length)];
            heart.style.position = 'fixed';
            heart.style.left = Math.random() * 100 + 'vw';
            heart.style.top = '-10vh';
            heart.style.fontSize = (Math.random() * 15 + 15) + 'px';
            heart.style.pointerEvents = 'none';
            heart.style.zIndex = '9999';
            document.body.appendChild(heart);

            const duration = 5 + Math.random() * 5; // Rơi chậm hơn một chút
            
            // Chuyển động rơi xuống (trọng lực)
            gsap.to(heart, {
                y: window.innerHeight + 100,
                duration: duration,
                ease: "none",
                onComplete: () => heart.remove()
            });

            // Chuyển động lảo đảo qua lại (như lá rơi/hoa rơi)
            gsap.to(heart, {
                x: `+=${(Math.random() > 0.5 ? 1 : -1) * (50 + Math.random() * 100)}`,
                rotation: Math.random() * 360,
                duration: duration / (2 + Math.random() * 2), // Lảo đảo nhanh hơn tốc độ rơi
                repeat: -1,
                yoyo: true, // Lắc qua lắc lại
                ease: "sine.inOut"
            });
        }, 300); // Mỗi 300ms rơi 1 trái tim
    }

    function transitionToSpace() {
        // Kích hoạt mưa trái tim ngay khi đổi cảnh
        createFallingHearts();

        gsap.to(letterScreen, {
            opacity: 0,
            y: -50,
            scale: 0.9,
            duration: 0.8,
            ease: "power2.in",
            onComplete: () => {
                letterScreen.classList.add('hidden');
                spaceInstruction.classList.remove('hidden');
                musicBtn.classList.remove('hidden'); // Hiện nút nhạc
                gsap.fromTo([spaceInstruction, musicBtn], {opacity: 0, y: 20}, {opacity: 1, y: 0, duration: 1});
                inSpaceMode = true;
                // Xóa dòng set pointerEvents của uiLayer vì nó làm vô hiệu hóa các nút điều hướng và quay lại
                
                // Bắt đầu hiệu ứng mưa sao băng
                setTimeout(createMeteorShower, 2000);
            }
        });
    }

    // --- 2. SETUP THREE.JS 3D UNIVERSE ---
    const canvas = document.getElementById('webgl-canvas');
    
    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfff0f3); // Nền hồng nhạt
    scene.fog = new THREE.FogExp2(0xfff0f3, 0.002); // Sương mù hồng nhạt để tạo chiều sâu

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 0.1); // Nằm ngay tại trung tâm vũ trụ

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Controls
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.enableZoom = false; // Không cho cuộn chuột zoom ra xa theo yêu cầu
    controls.minDistance = 0.1;
    controls.maxDistance = 50;

    // --- 3. PARTICLES (PINK STARS) ---
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 3000;
    const posArray = new Float32Array(particlesCount * 3);
    const colorsArray = new Float32Array(particlesCount * 3);

    for(let i = 0; i < particlesCount * 3; i+=3) {
        // Spread particles in a large sphere
        posArray[i] = (Math.random() - 0.5) * 200;     // x
        posArray[i+1] = (Math.random() - 0.5) * 200;   // y
        posArray[i+2] = (Math.random() - 0.5) * 200;   // z

        // Hạt sao màu hồng đậm / đỏ mận để nổi bật trên nền hồng nhạt
        const mix = Math.random();
        colorsArray[i] = 0.9 + mix * 0.1; // r (high red)
        colorsArray[i+1] = 0.1 + mix * 0.3; // g (low green)
        colorsArray[i+2] = 0.4 + mix * 0.3; // b (magenta tint)
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.2,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.NormalBlending // Dùng NormalBlending để màu hiển thị thật trên nền sáng
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // --- 3.5. FIREFLIES (Đom đóm thần tiên) ---
    const fireflyCount = 150;
    const fireflyGeometry = new THREE.BufferGeometry();
    const fireflyPos = new Float32Array(fireflyCount * 3);
    const fireflyColors = new Float32Array(fireflyCount * 3);

    for(let i=0; i < fireflyCount * 3; i+=3) {
        fireflyPos[i] = (Math.random() - 0.5) * 60; // Gần trung tâm hơn sao
        fireflyPos[i+1] = (Math.random() - 0.5) * 60;
        fireflyPos[i+2] = (Math.random() - 0.5) * 60;

        // Màu vàng chanh / lục nhạt đặc trưng của đom đóm
        fireflyColors[i] = 0.9 + Math.random() * 0.1; // r
        fireflyColors[i+1] = 0.8 + Math.random() * 0.2; // g
        fireflyColors[i+2] = 0.2 + Math.random() * 0.3; // b
    }

    fireflyGeometry.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
    fireflyGeometry.setAttribute('color', new THREE.BufferAttribute(fireflyColors, 3));

    const fireflyMaterial = new THREE.PointsMaterial({
        size: 0.6, // To hơn sao một chút
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.NormalBlending // Glow effect
    });

    const firefliesMesh = new THREE.Points(fireflyGeometry, fireflyMaterial);
    scene.add(firefliesMesh);

    // --- 4. GALAXY PHOTO UNIVERSE ---
    const uniquePhotosCount = 9;
    const imageMeshes = []; // Chỉ lưu 9 ảnh chính để click và điều hướng
    const borderMeshes = []; // Lưu các viền ảnh để làm hiệu ứng nhịp đập
    
    // Web Audio API variables
    let audioCtx, analyser, dataArray;
    let isAudioInitialized = false;

    const textureLoader = new THREE.TextureLoader();
    const textures = [];
    
    // Create a group for images to rotate them together
    const imageGroup = new THREE.Group();
    scene.add(imageGroup);

    // Preload textures
    let loadedCount = 0;
    for (let i = 1; i <= uniquePhotosCount; i++) {
        const imgUrl = `images/${i}.jpg?v=${Date.now()}`;
        textureLoader.load(imgUrl, (texture) => {
            textures.push(texture);
            loadedCount++;
            if (loadedCount === uniquePhotosCount) {
                buildGalaxy();
            }
        });
    }

    function buildGalaxy() {
        // --- BƯỚC 1: 9 TẤM ẢNH CHÍNH (Đẹp, ngay ngắn, ở gần) ---
        for (let i = 0; i < uniquePhotosCount; i++) {
            const texture = textures[i]; // Lấy đúng 9 ảnh gốc
            
            // Kích thước to rõ ràng
            const geometry = new THREE.PlaneGeometry(4 * 1.5, 6 * 1.5);
            
            const material = new THREE.MeshBasicMaterial({ 
                map: texture,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0 // Sẽ fade in
            });

            const mesh = new THREE.Mesh(geometry, material);
            
            // Xếp thành 1 vòng tròn bao quanh Camera
            const radius = 30; // Bán kính gần
            const theta = (i / uniquePhotosCount) * Math.PI * 2;
            
            mesh.position.x = radius * Math.cos(theta);
            mesh.position.y = Math.sin(theta * 3) * 4; // Dập dềnh nhẹ nhàng
            mesh.position.z = radius * Math.sin(theta);

            // Mặt hướng về trung tâm (camera)
            mesh.lookAt(0, 0, 0);

            // Xóa dòng mesh.rotation.z = 0 vì nó gây lỗi Euler angle lật ngược ảnh!

            // Lưu trạng thái gốc
            mesh.userData = {
                originalPos: mesh.position.clone(),
                originalRot: mesh.rotation.clone()
            };

            // THÊM VIỀN TRẮNG (BORDER) CHO ẢNH NỔI BẬT HƠN
            const borderGeometry = new THREE.PlaneGeometry(4 * 1.5 + 0.3, 6 * 1.5 + 0.3); // Kích thước to hơn ảnh 1 chút
            const borderMaterial = new THREE.MeshBasicMaterial({ 
                color: 0xffffff, // Màu trắng tinh khôi
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0 // Sẽ fade in cùng ảnh
            });
            const borderMesh = new THREE.Mesh(borderGeometry, borderMaterial);
            borderMesh.position.z = -0.05; // Lùi về sau ảnh một chút xíu xíu
            borderMesh.raycast = () => {}; // Vô hiệu hóa click chuột (raycast) vào viền để không bị lỗi click
            mesh.add(borderMesh); // Gắn viền làm con của ảnh chính
            borderMeshes.push(borderMesh); // Lưu để làm hiệu ứng nhạc

            imageGroup.add(mesh);
            imageMeshes.push(mesh); // Chỉ ảnh chính mới vào mảng này

            // Hiệu ứng hiện ra cho ảnh
            gsap.to(material, { 
                opacity: 1, 
                duration: 2, 
                delay: i * 0.1 
            });
            // Hiệu ứng hiện ra cho viền
            gsap.to(borderMaterial, { 
                opacity: 0.8, // Viền sáng 80%
                duration: 2, 
                delay: i * 0.1 
            });
        }

        // --- BƯỚC 2: ẢNH NỀN VŨ TRỤ (Mờ ảo, nhỏ xíu, ở rất xa) ---
        const totalBackgroundPhotos = 400; 
        for (let i = 0; i < totalBackgroundPhotos; i++) {
            const texture = textures[Math.floor(Math.random() * uniquePhotosCount)];
            
            // Ảnh nền siêu nhỏ
            const scale = 0.2 + Math.random() * 0.3; 
            const geometry = new THREE.PlaneGeometry(4 * scale, 6 * scale);
            
            // Màu hồng lấp lánh mờ ảo
            const isCute = Math.random() > 0.5;
            const color = isCute ? 0xffcdd2 : 0xffffff;

            const material = new THREE.MeshBasicMaterial({ 
                map: texture,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0, 
                color: color
            });

            const mesh = new THREE.Mesh(geometry, material);
            
            // Đẩy ra ngoài xa tít tắp (từ 70 đến 250)
            const r = 70 + Math.random() * 180; 
            
            // Phân bố toàn bộ hình cầu
            const u = Math.random();
            const v = Math.random();
            const theta = u * 2.0 * Math.PI;
            const phi = Math.acos(2.0 * v - 1.0);

            mesh.position.x = r * Math.sin(phi) * Math.cos(theta);
            mesh.position.y = r * Math.cos(phi);
            mesh.position.z = r * Math.sin(phi) * Math.sin(theta);

            mesh.lookAt(0, 0, 0);
            
            // Ảnh nền thì có thể lộn xộn nghiêng ngả tùy ý
            mesh.rotation.z = (Math.random() - 0.5) * Math.PI;

            imageGroup.add(mesh);
            // KHÔNG push vào imageMeshes để không bị click nhầm

            gsap.to(material, { 
                opacity: 0.8 + Math.random() * 0.2, // Hiển thị rõ ràng, không mờ nữa
                duration: 3 + Math.random() * 3, 
                delay: Math.random() * 3 
            });
        }
    }

    // --- 5. INTERACTION (RAYCASTER) ---
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let inSpaceMode = false;
    let zoomedImage = null;

    // Handle Clicks with drag prevention
    let mouseDownPos = { x: 0, y: 0 };
    window.addEventListener('mousedown', (e) => {
        mouseDownPos.x = e.clientX;
        mouseDownPos.y = e.clientY;
    });

    window.addEventListener('click', (event) => {
        if (!inSpaceMode) return;

        // Bỏ qua nếu người dùng vừa kéo/vuốt màn hình (drag) để xoay camera
        const dist = Math.hypot(event.clientX - mouseDownPos.x, event.clientY - mouseDownPos.y);
        if (dist > 5) return; 

        // Bỏ qua nếu click trúng các nút bấm giao diện (như nút Quay lại, Next, Prev, Nhạc)
        if (event.target.closest('button')) return;

        // Calculate mouse position in normalized device coordinates (-1 to +1)
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);

        // Check intersections with main images ONLY
        const intersects = raycaster.intersectObjects(imageMeshes);

        if (intersects.length > 0) {
            const object = intersects[0].object;
            zoomToImage(object);
        }
    });

    // Zoom Function
    function zoomToImage(mesh) {
        if (zoomedImage === mesh) return;
        zoomedImage = mesh;

        // Disable orbit controls during zoom
        controls.enabled = false;

        // Tính toán vị trí và hướng của ảnh trên không gian thế giới thực
        const targetWorldPos = new THREE.Vector3();
        mesh.getWorldPosition(targetWorldPos);
        
        const targetWorldQuat = new THREE.Quaternion();
        mesh.getWorldQuaternion(targetWorldQuat);
        
        // Di chuyển camera tới gần ảnh (cách 8 unit dọc theo trục Z của ảnh)
        const direction = new THREE.Vector3(0, 0, 1).applyQuaternion(targetWorldQuat);
        const targetCamPos = targetWorldPos.clone().add(direction.multiplyScalar(8));
        
        // Lấy trục Y của ảnh làm trục 'up' cho camera để camera không bị nghiêng
        const imageUp = new THREE.Vector3(0, 1, 0).applyQuaternion(targetWorldQuat);
        
        // Dùng một Camera ảo để mượn hàm tính Quaternion siêu chuẩn của Three.js
        const tempCam = camera.clone();
        tempCam.position.copy(targetCamPos);
        tempCam.up.copy(imageUp);
        tempCam.lookAt(targetWorldPos); // Camera phải nhìn thẳng vào ảnh
        const targetCamQuat = tempCam.quaternion.clone();

        // Animate Camera Position
        gsap.to(camera.position, {
            x: targetCamPos.x,
            y: targetCamPos.y,
            z: targetCamPos.z,
            duration: 1.5,
            ease: "power3.inOut"
        });

        // Animate Camera Rotation (Quaternion)
        const proxy = { t: 0 };
        const startQuat = camera.quaternion.clone();
        
        gsap.to(proxy, {
            t: 1,
            duration: 1.5,
            ease: "power3.inOut",
            onUpdate: () => {
                camera.quaternion.slerpQuaternions(startQuat, targetCamQuat, proxy.t);
            },
            onComplete: () => {
                backBtn.classList.remove('hidden');
                prevBtn.classList.remove('hidden');
                nextImgBtn.classList.remove('hidden');
                gsap.fromTo([backBtn, prevBtn, nextImgBtn], {opacity: 0}, {opacity: 1, duration: 0.5});
            }
        });
    }

    const prevBtn = document.getElementById('prev-btn');
    const nextImgBtn = document.getElementById('next-img-btn');

    function navigateZoom(direction) {
        if (!zoomedImage) return;

        let index = imageMeshes.indexOf(zoomedImage);
        index += direction;
        if (index < 0) index = imageMeshes.length - 1;
        if (index >= imageMeshes.length) index = 0;
        
        zoomedImage = null; // Reset so zoomToImage doesn't early exit
        zoomToImage(imageMeshes[index]);
    }

    prevBtn.addEventListener('click', () => navigateZoom(-1));
    nextImgBtn.addEventListener('click', () => navigateZoom(1));
    
    // Touch swipe support for zooming
    let touchStartX = 0;
    window.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    window.addEventListener('touchend', (e) => {
        if (!zoomedImage) return;
        const touchEndX = e.changedTouches[0].screenX;
        const diff = touchEndX - touchStartX;
        if (diff > 50) navigateZoom(-1); // Swipe right
        if (diff < -50) navigateZoom(1); // Swipe left
    });

    // Keyboard support
    window.addEventListener('keydown', (e) => {
        if (!zoomedImage) return;
        if (e.key === 'ArrowLeft') navigateZoom(-1);
        if (e.key === 'ArrowRight') navigateZoom(1);
    });

    // Back Button Function
    backBtn.addEventListener('click', () => {
        zoomedImage = null;
        
        gsap.to([backBtn, prevBtn, nextImgBtn], {
            opacity: 0, 
            duration: 0.3, 
            onComplete: () => {
                backBtn.classList.add('hidden');
                prevBtn.classList.add('hidden');
                nextImgBtn.classList.add('hidden');
            }
        });

        // Trả Camera về góc nhìn toàn cảnh vũ trụ (trung tâm)
        gsap.to(camera.position, {
            x: 0,
            y: 0,
            z: 0.1,
            duration: 1.5,
            ease: "power3.inOut"
        });

        // Lấy lại target cho OrbitControls (nhìn về trung tâm)
        gsap.to(controls.target, {
            x: 0,
            y: 0,
            z: 0,
            duration: 1.5,
            ease: "power3.inOut"
        });
        
        // Tính góc xoay trung tâm để trả camera về thẳng mượt mà
        const tempCam = camera.clone();
        tempCam.position.set(0, 0, 0.1);
        tempCam.up.set(0, 1, 0);
        tempCam.lookAt(0, 0, 0);
        const centerQuat = tempCam.quaternion.clone();

        const proxy = { t: 0 };
        const startQuat = camera.quaternion.clone();
        
        gsap.to(proxy, {
            t: 1,
            duration: 1.5,
            ease: "power3.inOut",
            onUpdate: () => {
                camera.quaternion.slerpQuaternions(startQuat, centerQuat, proxy.t);
            },
            onComplete: () => {
                controls.enabled = true; // Re-enable orbit controls
            }
        });
    });

    // Handle cursor style for hovering over images
    window.addEventListener('mousemove', (event) => {
        if (!inSpaceMode || zoomedImage) {
            document.body.style.cursor = 'default';
            return;
        }

        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);

        const intersects = raycaster.intersectObjects(imageMeshes);
        if (intersects.length > 0) {
            document.body.style.cursor = 'pointer';
        } else {
            document.body.style.cursor = 'grab';
        }
    });
    
    window.addEventListener('mousedown', () => {
        if (inSpaceMode && !zoomedImage) document.body.style.cursor = 'grabbing';
    });
    window.addEventListener('mouseup', () => {
        if (inSpaceMode && !zoomedImage) document.body.style.cursor = 'grab';
    });


    // --- 6. SHOOTING STARS ---
    // Tạo texture vệt sáng cho sao băng (chỉ tạo 1 lần)
    const starCanvas = document.createElement('canvas');
    starCanvas.width = 16;
    starCanvas.height = 256;
    const starCtx = starCanvas.getContext('2d');
    const starGradient = starCtx.createLinearGradient(0, 0, 0, 256);
    starGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');      // Đuôi mờ
    starGradient.addColorStop(0.5, 'rgba(255, 51, 102, 0.8)');   // Thân màu hồng đậm để nổi bật
    starGradient.addColorStop(1, 'rgba(255, 255, 255, 1)');      // Đầu sáng chói
    starCtx.fillStyle = starGradient;
    starCtx.fillRect(0, 0, 16, 256);
    const shootingStarTexture = new THREE.CanvasTexture(starCanvas);

    function createMeteorShower() {
        if (!inSpaceMode) return;

        // Tạo 1 dải gồm nhiều sao băng (từ 8 đến 15 vệt)
        const count = 8 + Math.floor(Math.random() * 8);

        for (let i = 0; i < count; i++) {
            // Cho sao băng xuất hiện lác đác trong khoảng 2 giây
            setTimeout(() => {
                // Plane bự hơn, vệt dài hơn vì ở rất xa
                const geometry = new THREE.PlaneGeometry(1.5, 60 + Math.random() * 60);
                const material = new THREE.MeshBasicMaterial({ 
                    map: shootingStarTexture, 
                    transparent: true, 
                    blending: THREE.NormalBlending, // Chuyển sang NormalBlending để hiển thị rõ trên nền sáng
                    side: THREE.DoubleSide,
                    depthWrite: false,
                    opacity: 0.6 + Math.random() * 0.4
                });
                const star = new THREE.Mesh(geometry, material);
                scene.add(star);

                // Xuất phát từ RẤT XA (bán kính 350 đến 500)
                const r = 350 + Math.random() * 150;
                
                // Giới hạn khu vực xuất phát để chúng bay thành "1 dải" (chung 1 góc bầu trời)
                // Random 1 hướng chính cho cả dải
                const baseTheta = Math.random() * Math.PI * 2;
                const basePhi = Math.acos((Math.random() * 2) - 1);
                
                const startPhi = basePhi + (Math.random() - 0.5) * 1.5;
                const startTheta = baseTheta + (Math.random() - 0.5) * 1.5;
                const startPos = new THREE.Vector3().setFromSphericalCoords(r, startPhi, startTheta);
                
                // Bay tản ra nhiều hướng (target ngẫu nhiên ở phía đối diện)
                const targetPhi = Math.PI - startPhi + (Math.random() - 0.5) * 2;
                const targetTheta = startTheta + Math.PI + (Math.random() - 0.5) * 2;
                const targetPos = new THREE.Vector3().setFromSphericalCoords(r, targetPhi, targetTheta);

                star.position.copy(startPos);
                
                // Định hướng vệt sao băng
                const direction = new THREE.Vector3().subVectors(targetPos, startPos).normalize();
                star.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().negate());

                // Bay xé gió siêu nhanh nhưng vì xa nên thời gian rơi vào 2-4 giây
                gsap.to(star.position, {
                    x: targetPos.x,
                    y: targetPos.y,
                    z: targetPos.z,
                    duration: 2 + Math.random() * 2,
                    ease: "none",
                    onComplete: () => {
                        scene.remove(star);
                        geometry.dispose();
                        material.dispose();
                    }
                });
            }, Math.random() * 2000);
        }

        // Hẹn đợt mưa sao băng tiếp theo (sau 5 đến 10 giây)
        setTimeout(createMeteorShower, 5000 + Math.random() * 5000);
    }

    // --- 7. RENDER LOOP & RESIZE ---
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        
        const elapsedTime = clock.getElapsedTime();

        // Xoay nhẹ nhàng êm ái toàn bộ không gian (giảm tốc độ xoay so với ban đầu)
        if (!zoomedImage) {
            imageGroup.rotation.y = elapsedTime * 0.015;
            imageGroup.rotation.x = Math.sin(elapsedTime * 0.01) * 0.05;
        }

        // Đom đóm bay chập chờn
        if (typeof firefliesMesh !== 'undefined') {
            const time = elapsedTime * 0.5;
            const positions = firefliesMesh.geometry.attributes.position.array;
            for(let i=0; i<fireflyCount; i++) {
                // Di chuyển ngẫu nhiên lượn lờ
                positions[i*3 + 1] += Math.sin(time + i) * 0.02; // y
                positions[i*3] += Math.cos(time + i) * 0.01;     // x
            }
            firefliesMesh.geometry.attributes.position.needsUpdate = true;
        }

        // --- AUDIO VISUALIZER (Nhịp đập theo nhạc) ---
        if (isAudioInitialized && analyser && dataArray) {
            analyser.getByteFrequencyData(dataArray);
            
            // Lấy trung bình dải âm trầm (Bass) - 20 bins đầu tiên
            let bassSum = 0;
            for (let i = 0; i < 20; i++) {
                bassSum += dataArray[i];
            }
            const bassAvg = bassSum / 20; // Khoảng từ 0 đến 255
            
            // Tính toán độ phình ra của viền (từ 1.0 đến 1.15)
            const scaleAmount = 1.0 + (bassAvg / 255) * 0.15;
            
            // Cho cả viền và ảnh cùng "nhún nhảy"
            imageMeshes.forEach(mesh => {
                if (mesh !== zoomedImage) {
                    mesh.scale.x += (scaleAmount - mesh.scale.x) * 0.2;
                    mesh.scale.y += (scaleAmount - mesh.scale.y) * 0.2;
                }
            });

            borderMeshes.forEach(border => {
                if (border.userData.parentMesh !== zoomedImage) {
                    // Dùng công thức lerp đơn giản để viền phình ra và co lại mượt mà
                    border.scale.x += (scaleAmount - border.scale.x) * 0.2;
                    border.scale.y += (scaleAmount - border.scale.y) * 0.2;
                    
                    // Độ sáng của viền cũng nhấp nháy theo nhạc
                    if (border.material) {
                        const intensity = (bassAvg / 255);
                        border.material.color.setHSL(0.9, 0.8 * intensity, 0.8 + intensity * 0.2);
                    }
                }
            });

            // Các vì sao cũng nhún nhảy đập thình thịch nhẹ nhẹ
            const particleScale = 1.0 + (bassAvg / 255) * 0.1;
            particlesMesh.scale.x += (particleScale - particlesMesh.scale.x) * 0.1;
            particlesMesh.scale.y += (particleScale - particlesMesh.scale.y) * 0.1;
            particlesMesh.scale.z += (particleScale - particlesMesh.scale.z) * 0.1;
        }

        // Particle slow rotation
        particlesMesh.rotation.y = elapsedTime * 0.02;

        controls.update();
        renderer.render(scene, camera);
    }
    
    animate();

    // Handle Window Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

});
