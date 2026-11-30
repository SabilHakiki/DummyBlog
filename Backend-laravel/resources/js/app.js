import "./bootstrap";
import "flowbite";

import { Jodit } from "jodit";
import "jodit/es2021/jodit.min.css";

var themeToggleDarkIcon = document.getElementById("theme-toggle-dark-icon");
var themeToggleLightIcon = document.getElementById("theme-toggle-light-icon");

// EDITOR JODIT
document.addEventListener("DOMContentLoaded", () => {
    const editor = document.querySelector("#body");

    if (editor) {
        new Jodit(editor, {
            height: 400,
            placeholder: "Write your article...",
        });
    }
});

// IMAGE PREVIEW
const imageInput = document.querySelector("#image");
const imagePreview = document.querySelector("#image-preview");
const imagePreviewContainer = document.querySelector(
    "#image-preview-container",
);

if (imageInput) {
    imageInput.addEventListener("change", function () {
        const file = this.files[0];

        if (file) {
            const reader = new FileReader();

            reader.onload = function (event) {
                imagePreview.src = event.target.result;
                imagePreviewContainer.classList.remove("hidden");
            };

            reader.readAsDataURL(file);
        } else {
            imagePreview.src = "";
            imagePreviewContainer.classList.add("hidden");
        }
    });
}

// Change the icons inside the button based on previous settings
if (
    localStorage.getItem("color-theme") === "dark" ||
    (!("color-theme" in localStorage) &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
) {
    themeToggleLightIcon.classList.remove("hidden");
} else {
    themeToggleDarkIcon.classList.remove("hidden");
}

var themeToggleBtn = document.getElementById("theme-toggle");

themeToggleBtn.addEventListener("click", function () {
    // toggle icons inside button
    themeToggleDarkIcon.classList.toggle("hidden");
    themeToggleLightIcon.classList.toggle("hidden");

    // if set via local storage previously
    if (localStorage.getItem("color-theme")) {
        if (localStorage.getItem("color-theme") === "light") {
            document.documentElement.classList.add("dark");
            localStorage.setItem("color-theme", "dark");
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("color-theme", "light");
        }

        // if NOT set via local storage previously
    } else {
        if (document.documentElement.classList.contains("dark")) {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("color-theme", "light");
        } else {
            document.documentElement.classList.add("dark");
            localStorage.setItem("color-theme", "dark");
        }
    }
});
