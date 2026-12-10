// ===== JavaScript específico de Portafolio =====

document.querySelectorAll("[data-results-carousel]").forEach((carousel) => {
                const track = carousel.querySelector("[data-results-track]");
                const previousButton = carousel.querySelector("[data-results-prev]");
                const nextButton = carousel.querySelector("[data-results-next]");
                const pagination = carousel.querySelector("[data-results-pagination]");
                const slides = Array.from(track.children);
                const dialog = carousel.closest(".portfolio-results").querySelector("[data-results-lightbox]");
                const dialogContent = dialog.querySelector("[data-results-lightbox-content]");
                const closeDialogButton = dialog.querySelector("[data-results-lightbox-close]");
                let indicators = [];
                let renderedPageCount = 0;

                const getVisibleCount = () => Number.parseInt(getComputedStyle(track).getPropertyValue("--results-visible-count"), 10) || 1;
                const getPageCount = () => Math.ceil(slides.length / getVisibleCount());
                const getPageStep = () => {
                    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
                    return (slides[0].getBoundingClientRect().width + gap) * getVisibleCount();
                };
                const getScrollBehavior = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
                const updateButtons = () => {
                    previousButton.disabled = track.scrollLeft <= 0;
                    nextButton.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
                };
                const updateIndicators = () => {
                    const activePage = Math.min(getPageCount() - 1, Math.round(track.scrollLeft / getPageStep()));
                    indicators.forEach((indicator, index) => {
                        indicator.setAttribute("aria-current", String(index === activePage));
                    });
                };
                const scrollToPage = (pageIndex) => {
                    track.scrollTo({ left: pageIndex * getPageStep(), behavior: getScrollBehavior() });
                };
                const renderIndicators = () => {
                    const pageCount = getPageCount();
                    pagination.replaceChildren();
                    indicators = Array.from({ length: pageCount }, (_, index) => {
                        const indicator = document.createElement("button");
                        indicator.className = "results-indicator";
                        indicator.type = "button";
                        indicator.setAttribute("aria-label", `Mostrar grupo ${index + 1} de ${pageCount}`);
                        indicator.setAttribute("aria-current", String(index === 0));
                        indicator.addEventListener("click", () => scrollToPage(index));
                        pagination.append(indicator);
                        return indicator;
                    });
                    renderedPageCount = pageCount;
                };
                const syncCarousel = () => {
                    if (getPageCount() !== renderedPageCount) renderIndicators();
                    updateButtons();
                    updateIndicators();
                };

                previousButton.addEventListener("click", () => track.scrollBy({ left: -getPageStep(), behavior: getScrollBehavior() }));
                nextButton.addEventListener("click", () => track.scrollBy({ left: getPageStep(), behavior: getScrollBehavior() }));
                track.addEventListener("scroll", updateButtons, { passive: true });
                track.addEventListener("scroll", updateIndicators, { passive: true });
                window.addEventListener("resize", syncCarousel);
                syncCarousel();

                carousel.querySelectorAll("[data-results-image]").forEach((imageButton) => {
                    imageButton.addEventListener("click", () => {
                        const image = imageButton.querySelector("img");
                        const enlargedContent = image
                            ? image.cloneNode()
                            : imageButton.querySelector(".results-image-placeholder").cloneNode(true);

                        if (image) enlargedContent.className = "results-lightbox-image";
                        else enlargedContent.classList.add("results-image-placeholder--zoomed");

                        dialogContent.replaceChildren(enlargedContent);
                        dialog.showModal();
                    });
                });

                closeDialogButton.addEventListener("click", () => dialog.close());
                dialog.addEventListener("click", (event) => {
                    if (event.target === dialog) dialog.close();
                });
            });
// ===== Labor social: reproducción audiovisual =====
(() => {
    const section = document.querySelector("[data-social-projects]");
    if (!section) return;

    const videos = Array.from(section.querySelectorAll("[data-social-video]"));
    const lightbox = section.closest(".portfolio-social").querySelector("[data-social-lightbox]");
    const lightboxContent = lightbox.querySelector("[data-social-lightbox-content]");
    const closeLightboxButton = lightbox.querySelector("[data-social-lightbox-close]");
    const managedVideos = new Set(videos);

    const pauseAll = (exceptVideo = null) => {
        managedVideos.forEach((video) => {
            if (video !== exceptVideo) video.pause();
        });
    };

    const loadVideo = (video) => {
        if (video.dataset.loaded === "true") return;

        const source = video.dataset.src;
        if (!source) return;

        video.dataset.loaded = "true";
        video.src = source;
        video.load();
    };

    const playVideo = (video) => {
        video.play().catch((error) => {
            if (error.name !== "AbortError") {
                console.error(`No se pudo reproducir ${video.dataset.src}.`, error);
            }
        });
    };

    const enableLazyPlayback = (video) => {
        video.preload = "metadata";
        video.addEventListener("play", () => {
            pauseAll(video);
            if (video.dataset.loaded === "true") return;

            loadVideo(video);
            playVideo(video);
        });
        video.addEventListener("error", () => {
            if (video.dataset.loaded === "true" && video.error && video.error.code !== 1) {
                console.error(`No se pudo cargar ${video.dataset.src}.`, video.error);
            }
        });
    };

    videos.forEach(enableLazyPlayback);

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
                .forEach((entry) => {
                    loadVideo(entry.target);
                    observer.unobserve(entry.target);
                });
        }, { rootMargin: "400px 0px", threshold: 0 });

        videos.forEach((video) => observer.observe(video));
    }

    section.querySelectorAll("[data-social-video-button]").forEach((button) => {
        button.addEventListener("click", () => {
            const card = button.closest(".portfolio-project");
            const sourceVideo = card.querySelector("[data-social-video]");
            pauseAll();

            const modalVideo = sourceVideo.cloneNode(true);
            modalVideo.removeAttribute("data-social-video");
            modalVideo.removeAttribute("src");
            delete modalVideo.dataset.loaded;
            modalVideo.dataset.src = sourceVideo.dataset.src || sourceVideo.currentSrc || sourceVideo.src;
            modalVideo.controls = true;
            modalVideo.muted = false;
            modalVideo.loop = false;
            enableLazyPlayback(modalVideo);
            managedVideos.add(modalVideo);

            lightboxContent.replaceChildren(modalVideo);
            lightbox.showModal();
            loadVideo(modalVideo);
            playVideo(modalVideo);
        });
    });

    const closeLightbox = () => {
        const modalVideo = lightboxContent.querySelector("video");
        if (modalVideo) {
            modalVideo.pause();
            modalVideo.removeAttribute("src");
            modalVideo.dataset.src = "";
            delete modalVideo.dataset.loaded;
            modalVideo.load();
            managedVideos.delete(modalVideo);
        }
        lightboxContent.replaceChildren();
        if (lightbox.open) lightbox.close();
    };

    closeLightboxButton.addEventListener("click", closeLightbox);
    lightbox.addEventListener("cancel", (event) => {
        event.preventDefault();
        closeLightbox();
    });
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
    });
})();