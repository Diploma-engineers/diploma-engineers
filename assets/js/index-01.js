

document.addEventListener("DOMContentLoaded", function () {

    const track = document.querySelector(".fy-slider-track");
    const cards = document.querySelectorAll(".fy-subject-card");

    const nextButton = document.querySelector(".fy-next");
    const prevButton = document.querySelector(".fy-prev");

    let currentIndex = 0;


    function getVisibleCards() {

        if (window.innerWidth > 1100) {
            return 4;
        }

        if (window.innerWidth > 700) {
            return 2;
        }

        return 1;

    }


    function updateSlider() {

        if (window.innerWidth <= 700) {
            return;
        }


        const visibleCards = getVisibleCards();

        const cardWidth = cards[0].offsetWidth;

        const gap = 20;

        const maxIndex =
            Math.max(
                0,
                cards.length - visibleCards
            );


        if (currentIndex > maxIndex) {

            currentIndex = maxIndex;

        }


        const translateValue =
            currentIndex * (cardWidth + gap);


        track.style.transform =
            `translateX(-${translateValue}px)`;

    }


    /* NEXT BUTTON */

    nextButton.addEventListener("click", function () {

        const visibleCards = getVisibleCards();

        const maxIndex =
            Math.max(
                0,
                cards.length - visibleCards
            );


        if (currentIndex < maxIndex) {

            currentIndex++;

        }

        else {

            currentIndex = 0;

        }


        updateSlider();

    });


    /* PREVIOUS BUTTON */

    prevButton.addEventListener("click", function () {

        const visibleCards = getVisibleCards();

        const maxIndex =
            Math.max(
                0,
                cards.length - visibleCards
            );


        if (currentIndex > 0) {

            currentIndex--;

        }

        else {

            currentIndex = maxIndex;

        }


        updateSlider();

    });


    /* WINDOW RESIZE */

    window.addEventListener("resize", function () {

        currentIndex = 0;

        updateSlider();

    });

});

