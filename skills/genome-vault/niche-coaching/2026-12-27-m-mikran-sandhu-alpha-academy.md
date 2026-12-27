---
vault: niche-coaching
repo: M-Mikran-Sandhu/Alpha-Academy
stars: 4
ai_score: 8/10
query: education academy website tailwind html
url: https://github.com/M-Mikran-Sandhu/Alpha-Academy
harvested: 2026-12-27
---
# Alpha-Academy (niche-coaching · Score 8/10)
> Multi-page education website for Alpha Academy, built with HTML, CSS, JavaScript, and Tailwind CSS. Live on Netlify.

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
# Alpha Academy Website

[![Website](https://img.shields.io/website?url=https%3A%2F%2Falpha-acadmey.netlify.app%2F&label=alpha-acadmey.netlify.app&style=for-the-badge)](https://alpha-acadmey.netlify.app/)

<!-- Add a relevant screenshot of the website homepage here -->

Welcome to the repository for the Alpha Academy website. Alpha Academy is a forward-thinking educational institution dedicated to providing high-quality learning experiences and shaping the future of education through innovation and technology.

## Table of Contents

- [About The Project](#about-the-project)
  - [Mission](#mission)
  - [Vision](#vision)
  - [History](#history)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Contact](#contact)
- [Contributing](#contributing)
- [License](#license)

## About The Project

The Alpha Academy website ([https://alpha-acadmey.netlify.app/](https://alpha-acadmey.netlify.app/)) serves as the digital gateway to our institution. It showcases our diverse range of academic and professional development programs, highlights our commitment to excellence, and provides resources for prospective and current students.

### Mission

Our mission is to provide quality education that empowers students to achieve their full potential and become leaders in their chosen fields.

### Vision

Our vision is to be the leading educational institution that shapes the future of education through innovation, excellence, and student success.

### History

Founded in 1996 by Prof. Imran Qamar Sandhu, Alpha Academy has grown from a small coaching center in Gujranwala, Pakistan, into a comprehensive educational institution. With over 27 years of experience, we have consistently adapted to the evolving educational landscape, integrating technology and innovative teaching methods to support thousands of students.

## Key Features

- **Comprehensive Exam Preparation:** Specialized programs for Matric, Intermediate (FSc/ICS), O/A Levels, and BS program entrance tests.
- **Professional Development Courses:** Industry-focused training in areas like Web Development, WordPress Development, AI & Machine Learning, and Database Management.
- **Innovative Learning:** Exploration of modern educational technologies, including VR learning environments.
- **Experienced Faculty:** A dedicated team of over 25 expert instructors.
- **Proven Success:** A track record of excellence with a 98% student success rate and over 5000 students taught.
- **Rich Blog Content:** Over 500 articles on study tips, career guidance, technology trends, and community insights.
- **Student Portal:** Dedicated access for students (details likely within the portal itself).
- **Multiple Contact Channels:** Easy ways to connect via WhatsApp, phone, and email.

## Technology Stack

- **Hosting:** Deployed on [Netlify](https://www.netlify.com/).
- **Frontend:** Built using modern web technologies (likely HTML, CSS, JavaScript, and potentially a framework).

## Getting Started

To explore Alpha Academy and its offerings, simply visit the live website:

[https://alpha-acadmey.netlify.app/](https://alpha-acadmey.netlify.app/)

## Contact

Get in touch with Alpha Academy:

- **Address:** Alpha Academy, Main Campus, Gujranwala, Pakistan
- **Phone:** +92 319 644 6120 / +92 321 644 3914
- **Email:** alphaacademy793@outlook.com / alphaacademy793@gmail.com
- **Website:** [https://alpha-acadmey.netlify.app/contact](https://alpha-acadmey.netlify.app/contact)

## Contributing

Contributions are not actively sought for this project repository, as it primarily serves as a placeholder or deployment source for the live website. If you have suggestions or feedback regarding the website itself, please use the contact methods provided above.

## License

This project is proprietary to Alpha Academy. All rights reserved.



## Extracted Code Structure & Patterns

### Source File: `alpha_academy_website/about.html`
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>About Us - Alpha Academy</title>
    <meta name="description" content="Learn about Alpha Academy's mission, vision, and commitment to excellence in education.">
    
    <!-- Favicon -->
    <link rel="shortcut icon" href="https://i.pinimg.com/736x/99/bb/1f/99bb1f0ecaf97dcbdb82a6ecab11e556.jpg" type="image/x-icon">
    
    <!-- Font Awesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        primary: '#2F8D46',
                        secondary: '#1A1A1A',
                        accent: '#00B4D8',
                        'accent-light': '#90E0EF',
                        'accent-cyan': '#48CAE4',
                    },
                    fontFamily: {
                        'space': ['Space Grotesk', 'sans-serif'],
                    },
                    boxShadow: {
                        'glow': '0 0 15px rgba(47, 141, 70, 0.5)',
                        'glow-blue': '0 0 20px rgba(0, 180, 216, 0.5)',
                    },
                    backgroundImage: {
                        'gradient-primary': 'linear-gradient(135deg, #2F8D46 0%, #48CAE4 100%)',
                        'gradient-secondary': 'linear-gradient(135deg, #1A1A1A 0%, #2F8D46 100%)',
                        'gradient-futuristic': 'linear-gradient(135deg, #00B4D8 0%, #90E0EF 100%)',
                    }
                }
            }
        }
    </script>
    <style>
        body {
            font-family: 'Space Grotesk', sans-serif;
            background-color: #FFFFFF;
            color: #1A1A1A;
        }

        .glass-effect {
            background: rgba(255, 255, 255, 0.9);
            -webkit-backdrop-filter: blur(10px);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(0, 0, 0, 0.1);
        }

        .hover-glow:hover {
            box-shadow: 0 0 20px rgba(47, 141, 70, 0.3);
            transform: translateY(-2px);
        }

        /* Custom scrollbar */
        ::-webkit-scrollbar {
            width: 8px;
        }

        ::-webkit-scrollbar-track {
            background: #F5F5F5;
        }

        ::-webkit-scrollbar-thumb {
            background: #2F8D46;
            border-radius: 4px;
        }

        ::-webkit-scrollbar-thumb:hover {
            background: #48CAE4;
        }

        /* WhatsApp Button Styles */
        .whatsapp-button {
            position: fixed;
            left: 20px;
            bottom: 20px;
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 24px;
            background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
            color: white;
            border-radius: 50px;
            box-shadow: 0 4px 15px rgba(37, 211, 102, 0.3);
            transition: all 0.3s ease;
            text-decoration: none;
            font-weight: 500;
            animation: float 3s ease-in-out infinite;
        }

        .whatsapp-button:hover {
            transform: translateY(-3px) scale(1.05);
            box-shadow: 0 6px 20px rgba(37, 211, 102, 0.4);
            animation: none;
        }

        .whatsapp-button i {
            font-size: 24px;
            animation: pulse 2s infinite;
        }

        .whatsapp-button span {
            display: none;
            animation: slideIn 0.5s ease-out;
        }

        @media (min-width: 640px) {
            .whatsapp-button span {
                display: inline;
            }
        }

        .whatsapp-button::before {
            content: '';
            position: absolute;
            top: -2px;
            left: -2px;
            right: -2px;
            bottom: -2px;
            background: linear-gradient(135deg, #F4C542 0%, #D4AF37 100%);
            border-radius: 50px;
            z-index: -1;
            opacity: 0.7;
            animation: borderGlow 2s infinite;
        }

        /* WhatsApp Button Animations */
        @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
            100% { transform: translateY(0px); }
        }

        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }

        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateX(-20px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }

        @keyframes borderGlow {
            0% {
                opacity: 0.7;
                transform: scale(1);
            }
            50% {
                opacity: 0.9;
                transform: scale(1.02);
            }
            100% {
                opacity: 0.7;
                transform: scale(1);
            }
        }

        /* Add a ripple effect on click */
        .whatsapp-button::after {
            content: '';
            position: absolute;
            width: 100%;
            height: 100%;
            top: 0;
            left: 0;
            pointer-events: none;
            background-image: radial-gradient(circle, #fff 10%, transparent 10.01%);
            background-repeat: no-repeat;
            background-position: 50%;
            transform: scale(10, 10);
            opacity: 0;
            transition: transform .5s, opacity 1s;
        }

        .whatsapp-button:active::after {
            transform: scale(0, 0);
            opacity: .3;
            transition: 0s;
        }

        /* Timeline Responsive Styles */
        @media (max-width: 768px) {
            .timeline-item {
                margin-bottom: 2rem;
            }
            
            .timeline-content {
                width: 100%;
                margin: 0;
                text-align: center;
            }
            
            .timeline-dot {
                display: no
```

### Source File: `alpha_academy_website/blog.html`
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Blog - Alpha Academy | Best Online Learning Platform in Pakistan</title>
    
    <!-- SEO Meta Tags -->
    <meta name="description" content="Explore Alpha Academy's blog for educational insights, study tips, career guidance, and the latest updates in online learning. Pakistan's leading educational platform.">
    <meta name="keywords" content="Alpha Academy, online education Pakistan, educational blog, study tips, career guidance, online learning, educational resources, student success, academic excellence, Pakistan education, digital learning, educational technology, student portal, online courses, educational insights, learning strategies, academic success, educational platform, student resources, educational blog Pakistan">
    <meta name="author" content="Alpha Academy">
    <meta name="robots" content="index, follow">
    <meta property="og:title" content="Blog - Alpha Academy | Best Online Learning Platform in Pakistan">
    <meta property="og:description" content="Explore educational insights, study tips, and career guidance on Alpha Academy's blog. Pakistan's leading educational platform.">
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://alphaacademy.com.pk/blog">
    
    <!-- Preload Critical Resources -->
    <link rel="preload" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" as="style">
    <link rel="preload" href="https://cdn.jsdelivr.net/npm/swiper@8/swiper-bundle.min.css" as="style">
    <link rel="preload" href="https://cdn.jsdelivr.net/npm/swiper@8/swiper-bundle.min.js" as="script">
    
    <!-- Defer Non-Critical CSS -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" media="print" onload="this.media='all'">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@8/swiper-bundle.min.css" media="print" onload="this.media='all'">
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="responsive.css">
    
    <!-- Favicon -->
    <link rel="icon" type="image/x-icon" href="images/favicon.ico">
    
    <!-- Canonical URL -->
    <link rel="canonical" href="https://alphaacademy.com.pk/blog">
    
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com" defer></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        primary: '#2F8D46',
                        secondary: '#1A1A1A',
                        accent: '#00B4D8',
                        'accent-light': '#90E0EF',
                        'accent-cyan': '#48CAE4',
                    },
                    fontFamily: {
                        'space': ['Space Grotesk', 'sans-serif'],
                    },
                    boxShadow: {
                        'glow': '0 0 15px rgba(47, 141, 70, 0.5)',
                        'glow-blue': '0 0 20px rgba(0, 180, 216, 0.5)',
                    },
                    backgroundImage: {
                        'gradient-primary': 'linear-gradient(135deg, #2F8D46 0%, #48CAE4 100%)',
                        'gradient-secondary': 'linear-gradient(135deg, #1A1A1A 0%, #2F8D46 100%)',
                        'gradient-futuristic': 'linear-gradient(135deg, #00B4D8 0%, #90E0EF 100%)',
                    }
                }
            }
        }
    </script>
    <style>
        body {
            font-family: 'Space Grotesk', sans-serif;
            background-color: #FFFFFF;
            color: #1A1A1A;
        }

        .glass-effect {
            background: rgba(255, 255, 255, 0.9);
            -webkit-backdrop-filter: blur(10px);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(0, 0, 0, 0.1);
        }

        .hover-glow:hover {
            box-shadow: 0 0 20px rgba(47, 141, 70, 0.3);
            transform: translateY(-2px);
        }

        .blog-card {
            transition: all 0.3s ease;
        }

        .blog-card:hover {
            transform: translateY(-5px);
        }

        .blog-image {
            transition: all 0.3s ease;
        }

        .blog-card:hover .blog-image {
            transform: scale(1.05);
        }

        /* WhatsApp Button Styles */
        .whatsapp-button {
            position: fixed;
            left: 20px;
            bottom: 20px;
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 24px;
            background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
            color: white;
            border-radius: 50px;
            box-shadow: 0 4px 15px rgba(37, 211, 102, 0.3);
            transition: all 0.3s ease;
            text-decoration: none;
            font-weight: 500;
            animation: float 3s ease-in-out infinite;
        }

        .whatsapp-button:hover {
            transform: translateY(-3px) scale(1.05);
            box-shadow: 0 6px 20px rgba(37, 211, 102, 0.4);
            animation: none;
        }

        .whatsapp-button i {
            font-size: 24px;
            animation: pulse 2s infinite;
        }

        .whatsapp-button span {
            display: none;
            animation: slideIn 0.5s ease-out;
        }

        @media (min-width: 640px) {
            .whatsapp-button span {
                display: inline;
            }
        }

        .whatsapp-button::before {
            content: '';
            position: absolute;
            top: -2px;
            left: -2px;
            right: -2px;
            bottom: -2px;
            background: linear-gradient(135deg, #F4C542 0%, #D4AF37 100%);
            border-radius: 50px;
            z-index: -1;
            opacity: 0.7;
            animation: borderGlow 2s infinite;
        }

        /* WhatsApp Button Animations */
        @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
            100% { transform: translateY(
```

### Source File: `alpha_academy_website/components/footer.html`
```html
<!-- Footer -->
<footer class="bg-gray-900 text-white py-20">
    <div class="container mx-auto px-4">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <!-- Logo and About -->
            <div>
                <div class="flex items-center space-x-2 mb-6">
                    <img src="https://i.pinimg.com/736x/99/bb/1f/99bb1f0ecaf97dcbdb82a6ecab11e556.jpg" alt="Alpha Academy Logo" class="h-10 w-10 rounded-lg">
                    <span class="text-xl font-bold">Alpha Academy</span>
                </div>
                <p class="text-gray-400 mb-6">Alpha Academy provides quality education since 1996. Founded by Prof. Imran Qamar Sandhu, we offer various courses and services to help students excel in their academic journey.</p>
                <div class="flex space-x-4">
                    <a href="#" class="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all">
                        <i class="fab fa-facebook-f"></i>
                    </a>
                    <a href="#" class="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all">
                        <i class="fab fa-twitter"></i>
                    </a>
                    <a href="#" class="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all">
                        <i class="fab fa-instagram"></i>
                    </a>
                    <a href="#" class="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all">
                        <i class="fab fa-linkedin-in"></i>
                    </a>
                </div>
            </div>

            <!-- Quick Links -->
            <div>
                <h3 class="text-lg font-bold mb-6">Quick Links</h3>
                <div class="space-y-4">
                    <a href="index.html" class="block text-gray-400 hover:text-white transition-colors">Home</a>
                    <a href="about.html" class="block text-gray-400 hover:text-white transition-colors">About Us</a>
                    <a href="courses.html" class="block text-gray-400 hover:text-white transition-colors">Courses</a>
                    <a href="blog.html" class="block text-gray-400 hover:text-white transition-colors">Blog</a>
                    <a href="team.html" class="block text-gray-400 hover:text-white transition-colors">Team</a>
                    <a href="contact.html" class="block text-gray-400 hover:text-white transition-colors">Contact</a>
                    <a href="student-portal.html" class="block text-gray-400 hover:text-white transition-colors">Student Portal</a>
                </div>
            </div>

            <!-- Contact Info -->
            <div>
                <h3 class="text-lg font-bold mb-6">Contact Us</h3>
                <div class="space-y-4">
                    <div class="flex items-start space-x-4">
                        <i class="fas fa-map-marker-alt mt-1"></i>
                        <div>
                            <p>Alpha Academy, Main Campus</p>
                            <p>Gujranwala, Pakistan</p>
                        </div>
                    </div>
                    <div class="flex items-start space-x-4">
                        <i class="fas fa-phone-alt mt-1"></i>
                        <div>
                            <p>+92 123 456 7890</p>
                            <p>+92 098 765 4321</p>
                        </div>
                    </div>
                    <div class="flex items-start space-x-4">
                        <i class="fas fa-envelope mt-1"></i>
                        <div>
                            <p>info@alphaacademy.com</p>
                            <p>support@alphaacademy.com</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Newsletter -->
            <div>
                <h3 class="text-lg font-bold mb-6">Newsletter</h3>
                <p class="text-gray-400 mb-4">Subscribe to our newsletter to receive updates on new courses, events, and educational insights.</p>
                <form class="flex">
                    <input type="email" class="flex-1 px-4 py-3 rounded-l-xl bg-white/10 border border-white/20 focus:outline-none focus:border-primary" placeholder="Your Email Address">
                    <button type="submit" class="px-6 py-3 bg-gradient-primary rounded-r-xl hover:shadow-glow transition-all" aria-label="Subscribe to newsletter">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </form>
            </div>
        </div>

        <div class="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p class="text-gray-400">&copy; 2025 Alpha Academy. All Rights Reserved.</p>
            <div class="flex space-x-6 mt-4 md:mt-0">
                <a href="#" class="text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
                <a href="#" class="text-gray-400 hover:text-white transition-colors">Terms of Service</a>
                <a href="#" class="text-gray-400 hover:text-white transition-colors">Cookie Policy</a>
            </div>
        </div>
    </div>
</footer> 
```
