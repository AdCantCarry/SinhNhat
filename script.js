// Đợi DOM load xong
document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. SETUP UI ANIMATIONS (GSAP) ---
    const introScreen = document.getElementById('intro-screen');
    const letterScreen = document.getElementById('letter-screen');
    const envelopeBtn = document.getElementById('envelope-btn');
    const flapGroup = document.getElementById('flap-group');
    const seal = document.getElementById('seal');
    const letterBox = document.getElementById('letter-box');
    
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

        // 1. Open flap and fade out seal
        tl.to(flapGroup, { rotationX: 180, duration: 0.5, ease: "power2.inOut" }, 0)
          .to(seal, { opacity: 0, duration: 0.2 }, 0)
        // 2. Envelope drops down and fades out
          .to(envelopeBtn, { y: 100, opacity: 0, duration: 0.6, ease: "power2.in" }, "+=0.2")
        // 3. Switch active screens
          .call(() => {
              introScreen.classList.remove('active');
              introScreen.classList.add('hidden');
              letterScreen.classList.remove('hidden');
              letterScreen.classList.add('active');
          })
        // 4. Letter pops up with a bounce
          .fromTo(letterBox, 
              { scale: 0, opacity: 0 }, 
              { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.5)",
                onComplete: () => {
                    letterOpenTime = Date.now();
                }
              }
          );
    });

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
                        questionText.innerText = "Trốn mất tiêu rồi! Bấm Có đi nào 😜";
                    }
                });
            }, 20000); // 20 giây
        }

        // Mở rộng không gian di chuyển ra toàn bộ lá thư (tránh nút Có)
        let randomX, randomY;
        do {
            randomX = (Math.random() - 0.5) * 500; // -250 to 250
            randomY = (Math.random() * -350) + 50; // -300 to 50 (cho bay lên hẳn nội dung thư)
        } while (Math.abs(randomX) < 100 && Math.abs(randomY) < 60); // Tránh khu vực nút Có

        gsap.to(noBtn, {
            x: randomX,
            y: randomY,
            duration: 0.1,
            ease: "power2.out",
            overwrite: "auto" // Xóa animation cũ ngay lập tức để không bị khựng
        });
    };

    noBtn.addEventListener('mouseenter', dodgeAction);
    noBtn.addEventListener('click', dodgeAction);

    // "Yes" Button Click -> Go to 3D Space
    yesBtn.addEventListener('click', () => {
        // Luôn luôn có hiệu ứng Heart Burst để chúc mừng
        createHeartBurst(yesBtn);

        const timePassed = Date.now() - letterOpenTime;

        if (timePassed > 10000) {
            // Sau 10s (chắc là bị nút Không hành hạ)
            questionText.innerText = "Quậy đủ chưa? Cuối cùng cũng phải làm người yêu anh thôi 😜💖";
            gsap.from(questionText, {scale: 0.8, opacity: 0, duration: 0.5, ease: "back.out(2)"});
        } else {
            // Bấm ngay lập tức (dưới 10s)
            questionText.innerText = "Yêu vợ nhấtttt! 🎉💖";
            gsap.fromTo(questionText, {scale: 0.5, rotation: -10}, {scale: 1.2, rotation: 0, color: '#ff1493', duration: 0.8, ease: "elastic.out(1, 0.3)"});
        }
        
        // Wait slightly longer for effect to play, then transition
        setTimeout(transitionToSpace, 2000);

        // Phát nhạc
        const bgm = document.getElementById('bgm');
        if (bgm) {
            bgm.volume = 0.5;
            bgm.play().catch(e => console.log("Audio autoplay blocked:", e));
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

    function transitionToSpace() {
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
    scene.fog = new THREE.FogExp2(0x05010a, 0.002); // Dark space fog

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

        // Pinkish and white colors
        const mix = Math.random();
        colorsArray[i] = 1.0; // r (high red for pink)
        colorsArray[i+1] = 0.6 + mix * 0.4; // g 
        colorsArray[i+2] = 0.7 + mix * 0.3; // b
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.2,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // --- 4. GALAXY PHOTO UNIVERSE ---
    const uniquePhotosCount = 15;
    const imageMeshes = []; // Chỉ lưu 15 ảnh chính để click và điều hướng
    const textureLoader = new THREE.TextureLoader();
    const textures = [];
    
    // Create a group for images to rotate them together
    const imageGroup = new THREE.Group();
    scene.add(imageGroup);

    // Preload textures
    let loadedCount = 0;
    for (let i = 1; i <= uniquePhotosCount; i++) {
        const imgUrl = `https://picsum.photos/400/600?random=${i}`;
        textureLoader.load(imgUrl, (texture) => {
            textures.push(texture);
            loadedCount++;
            if (loadedCount === uniquePhotosCount) {
                buildGalaxy();
            }
        });
    }

    function buildGalaxy() {
        // --- BƯỚC 1: 15 TẤM ẢNH CHÍNH (Đẹp, ngay ngắn, ở gần) ---
        for (let i = 0; i < uniquePhotosCount; i++) {
            const texture = textures[i]; // Lấy đúng 15 ảnh gốc
            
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

            // QUAN TRỌNG: Ảnh chính phải đứng ngay ngắn, không được nghiêng!
            mesh.rotation.z = 0;

            // Lưu trạng thái gốc
            mesh.userData = {
                originalPos: mesh.position.clone(),
                originalRot: mesh.rotation.clone()
            };

            imageGroup.add(mesh);
            imageMeshes.push(mesh); // Chỉ ảnh chính mới vào mảng này

            // Hiệu ứng hiện ra
            gsap.to(material, { 
                opacity: 1, 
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
    starGradient.addColorStop(0.5, 'rgba(255, 182, 193, 0.8)');  // Thân màu hồng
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
                    blending: THREE.AdditiveBlending,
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
