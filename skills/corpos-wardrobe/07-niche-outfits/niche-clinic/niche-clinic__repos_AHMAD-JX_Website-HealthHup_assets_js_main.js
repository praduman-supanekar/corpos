/* SOURCE: genome-vault/niche-clinic/repos/AHMAD-JX_Website-HealthHup/assets/js/main.js */
/***************************************************
==================== JS INDEX ======================
****************************************************/

(function($) {
    "use strict";

    // Get Device width
    let device_width = window.innerWidth;

    /////////////////////////////////////////////////////
    // 00. Preloader
    $(document).ready(function() {
        $('.preloader').hide();
    });
    /////////////////////////////////////////////////////

    // 07. Data backgrond
    $("[data-background").each(function() {
        $(this).css("background-image", "url( " + $(this).attr("data-background") + "  )");
    });

    /////////////////////////////////////////////////////
    // HERO - 9

    var testimonial_4 = new Swiper(".hero-9", {
        pagination: {
            el: ".swiper-pagination",
            type: "fraction",
        },
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
        direction: 'horizontal',
        loop: true,
        slidesPerView: 1,
        spaceBetween: 30,
        mousewheel: false,
        pagination: {
            el: '.swiper-pagination',
            type: 'fraction',
            clickable: true,

            renderFraction: function(currentClass, totalClass) {
                return '<span class="' + currentClass + '"></span>' + ' <span><i class="fa-solid fa-minus increase-dash"></i></span> ' + '<span class="' + totalClass + '"></span>';
            }
        },
        breakpoints: {
            1200: {
                slidesPerView: 1,
            },
            768: {
                slidesPerView: 1,
            },
            320: {
                slidesPerView: 1,
            },
        }
    });

    /////////////////////////////////////////////////////
    // 01. Cursor Animations

    // Home Page Client Cursor
    var client_cursor = document.getElementById("client_cursor");

    // Team Page Team Cursor
    var team_cursor = document.getElementById("team_cursor");

    // Portfolio  Cursor
    var portf_cursor_6 = document.getElementById("portf_cursor_6");

    // Featured  Cursor
    var featured_cursor = document.getElementById("featured_cursor");

    var portfolio4_cursor = document.getElementById("portfolio4_cursor");

    function mousemoveHandler(e) {
        try {
            const target = e.target;

            let tl = gsap.timeline({
                defaults: {
                    x: e.clientX,
                    y: e.clientY,
                }
            })
            let t2 = gsap.timeline({
                defaults: {
                    x: e.clientX,
                    y: e.clientY,
                }
            })

            // Home Page Client Cursor
            if (target.closest(".testimonial__img")) {
                tl.to(client_cursor, {
                    opacity: 1,
                    ease: "power4.out"
                }, "-=0.3");
            } else {
                t2.to(client_cursor, {
                    opacity: 0,
                    ease: "power4.out"
                }, "-=0.3");
            }

            // Team Page Team Cursor
            if (target.closest(".team__slider")) {
                tl.to(team_cursor, {
                    opacity: 1,
                    ease: "power4.out"
                }, "-=0.3");
            } else {
                t2.to(team_cursor, {
                    opacity: 0,
                    ease: "power4.out"
                }, "-=0.3");
            }

            // Portfolio Cursor
            if (target.closest(".portfoli