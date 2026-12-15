document.addEventListener("DOMContentLoaded", function () {
    // 1. Sänk hastigheten på hemsidans video
    const homeVideo = document.getElementById("home-video");
    const VIDEO_PLAYBACK_RATE = 0.5;

    if (homeVideo) {
        const setVideoRate = function () {
            homeVideo.defaultPlaybackRate = VIDEO_PLAYBACK_RATE;
            homeVideo.playbackRate = VIDEO_PLAYBACK_RATE;
        };
        setVideoRate();
        homeVideo.addEventListener("loadedmetadata", setVideoRate);
        homeVideo.addEventListener("play", setVideoRate);
    }

    // 2. Bild-lightbox
    const lightbox = document.getElementById("imgLightbox");
    const lightboxStage = document.getElementById("imgLightboxStage");
    const lightboxImg = document.getElementById("lightboxImg");
    const closeBtn = document.getElementById("imgLightboxClose");

    if (!lightbox || !lightboxStage || !lightboxImg) {
        return;
    }

    let zoomLevel = 1;

    function resetStage() {
        zoomLevel = 1;
        lightbox.classList.remove("zoomed");
        lightboxStage.scrollLeft = 0;
        lightboxStage.scrollTop = 0;

        lightboxImg.style.width = "";
        lightboxImg.style.height = "";
        lightboxImg.style.maxWidth = "92vw";
        lightboxImg.style.maxHeight = "92vh";
    }

    function applyZoom() {
        if (zoomLevel <= 1) {
            zoomLevel = 1;
            lightbox.classList.remove("zoomed");
            lightboxImg.style.width = "";
            lightboxImg.style.height = "";
            lightboxImg.style.maxWidth = "92vw";
            lightboxImg.style.maxHeight = "92vh";
            lightboxStage.scrollLeft = 0;
            lightboxStage.scrollTop = 0;
            return;
        }

        const baseWidth = lightboxStage.clientWidth || window.innerWidth;
        const targetWidth = Math.round(baseWidth * zoomLevel);

        lightbox.classList.add("zoomed");
        lightboxImg.style.maxWidth = "none";
        lightboxImg.style.maxHeight = "none";
        lightboxImg.style.width = targetWidth + "px";
        lightboxImg.style.height = "auto";

        requestAnimationFrame(function () {
            lightboxStage.scrollLeft = Math.max(0, (lightboxImg.offsetWidth - lightboxStage.clientWidth) / 2);
            lightboxStage.scrollTop = Math.max(0, (lightboxImg.offsetHeight - lightboxStage.clientHeight) / 2);
        });
    }

    function openImage(src, alt) {
        if (!src) {
            return;
        }

        resetStage();
        lightboxImg.style.display = "block";
        lightboxImg.onload = function () {
            applyZoom();
        };
        lightboxImg.src = src;
        lightboxImg.alt = alt || "";

        lightbox.classList.add("open");
        lightbox.setAttribute("aria-hidden", "false");
    }

    function closeLightbox() {
        resetStage();
        lightbox.classList.remove("open", "zoomed");
        lightbox.setAttribute("aria-hidden", "true");

        lightboxImg.onload = null;
        lightboxImg.src = "";
        lightboxImg.alt = "";
        lightboxImg.style.width = "";
        lightboxImg.style.height = "";
        lightboxImg.style.maxWidth = "";
        lightboxImg.style.maxHeight = "";
    }

    document.querySelectorAll(".port-img, .port-thumb, .exp-thumb").forEach(function (item) {
        item.addEventListener("click", function (e) {
            e.stopPropagation();
            const label = item.dataset.alt || item.getAttribute("aria-label") || item.alt || "";
            const fullImage = item.dataset.full || item.getAttribute("src");
            openImage(fullImage, label);
        });
    });

    lightboxImg.addEventListener("click", function (e) {
        e.stopPropagation();
        zoomLevel = zoomLevel > 1 ? 1 : 2;
        applyZoom();
    });

    lightbox.addEventListener("wheel", function (e) {
        if (!lightbox.classList.contains("open")) {
            return;
        }

        e.preventDefault();
        if (e.deltaY < 0) {
            zoomLevel = Math.min(4, zoomLevel + 0.25);
        } else {
            zoomLevel = Math.max(1, zoomLevel - 0.25);
        }
        applyZoom();
    }, { passive: false });

    if (closeBtn) {
        closeBtn.addEventListener("click", closeLightbox);
    }

    lightbox.addEventListener("click", function (e) {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            closeLightbox();
        }
    });
});