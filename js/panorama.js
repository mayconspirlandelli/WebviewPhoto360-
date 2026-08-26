import * as THREE from "three";

const IMAGE_URL = "panorama.jpg";
const FOV = 70;
const MIN_FOV = 30;
const MAX_FOV = 110;
const ROTATION_SPEED = 0.003;
const ZOOM_SPEED = 2;
const DRAG_THRESHOLD = 5;

const container = document.getElementById("container");
const loading = document.getElementById("loading");
const errorBox = document.getElementById("error");

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
    FOV,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
container.appendChild(renderer.domElement);

const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(500, 64, 64),
    new THREE.MeshBasicMaterial({
        side: THREE.BackSide,
        color: 0x000000,
    })
);
scene.add(sphere);

let isDragging = false;
let hasMoved = false;
let lastX = 0;
let lastY = 0;
let rotationX = 0;
let rotationY = 0;

function applyTexture(texture) {
    texture.colorSpace = THREE.SRGBColorSpace;
    sphere.material.map = texture;
    sphere.material.color.set(0xffffff);
    sphere.material.needsUpdate = true;
    hideLoading();
}

new THREE.TextureLoader().load(
    IMAGE_URL,
    applyTexture,
    undefined,
    function () {
        hideLoading();
        errorBox.classList.remove("hidden");
    }
);

function hideLoading() {
    loading.classList.add("hidden");
    const hint = document.getElementById("hint");
    if (hint) {
        hint.classList.add("fade");
    }
}

renderer.domElement.addEventListener("pointerdown", function (e) {
    isDragging = true;
    hasMoved = false;
    lastX = e.clientX;
    lastY = e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
});

window.addEventListener("pointermove", function (e) {
    if (!isDragging) return;

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;

    if (Math.abs(dx) + Math.abs(dy) > DRAG_THRESHOLD) {
        hasMoved = true;
    }

    rotationY += dx * ROTATION_SPEED;
    rotationX += dy * ROTATION_SPEED;
    rotationX = THREE.MathUtils.clamp(
        rotationX,
        -Math.PI / 2,
        Math.PI / 2
    );

    lastX = e.clientX;
    lastY = e.clientY;
});

window.addEventListener("pointerup", function () {
    isDragging = false;
});

renderer.domElement.addEventListener("click", function (e) {
    if (hasMoved) {
        e.stopPropagation();
    }
});

renderer.domElement.addEventListener(
    "wheel",
    function (e) {
        e.preventDefault();
        camera.fov = THREE.MathUtils.clamp(
            camera.fov + e.deltaY * ZOOM_SPEED * 0.01,
            MIN_FOV,
            MAX_FOV
        );
        camera.updateProjectionMatrix();
    },
    { passive: false }
);

document.getElementById("btn-zoom-in").addEventListener("click", function () {
    camera.fov = THREE.MathUtils.clamp(camera.fov - 10, MIN_FOV, MAX_FOV);
    camera.updateProjectionMatrix();
});

document.getElementById("btn-zoom-out").addEventListener("click", function () {
    camera.fov = THREE.MathUtils.clamp(camera.fov + 10, MIN_FOV, MAX_FOV);
    camera.updateProjectionMatrix();
});

document.getElementById("btn-fullscreen").addEventListener("click", function () {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
});

window.addEventListener("resize", function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
    requestAnimationFrame(animate);
    camera.rotation.x = rotationX;
    camera.rotation.y = rotationY;
    renderer.render(scene, camera);
}

animate();