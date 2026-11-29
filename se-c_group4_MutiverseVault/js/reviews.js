/* ==========================================================================
   Multiverse Vault — Page 6: Reviews (js/reviews.js)
   Handles review summary calculation, sorting ("Newest first"), star filter,
   interactive 1-5 star rating picker, validation, and localStorage saving.
   ========================================================================== */

(function () {
  "use strict";

  var REVIEWS_KEY = "mv_reviews";
  var BASE_AVG = 4.6;
  var BASE_COUNT = 128;

  var DEFAULT_REVIEWS = [
    {
      id: "seed-ayesha",
      name: "Ayesha K.",
      rating: 5,
      comment: "Great Art and fast delivery",
      dateLabel: "12 Nov",
      timestamp: Date.UTC(2026, 10, 12)
    },
    {
      id: "seed-hamza",
      name: "Hamza R.",
      rating: 4,
      comment: "Online Readers work well.",
      dateLabel: "9 Nov",
      timestamp: Date.UTC(2026, 10, 9)
    }
  ];

  var selectedRating = 0;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTodayLabel() {
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var now = new Date();
    return now.getDate() + " " + months[now.getMonth()];
  }

  function renderStars(rating) {
    var filled = Math.max(1, Math.min(5, Number(rating) || 5));
    return "★".repeat(filled) + "☆".repeat(5 - filled);
  }

  function getSavedUserReviews() {
    var stored = window.MVPageCommon.readStorage(REVIEWS_KEY, []);
    return Array.isArray(stored) ? stored : [];
  }

  function getAllReviews() {
    return getSavedUserReviews().concat(DEFAULT_REVIEWS);
  }

  function updateSummary() {
    var ratingEl = document.getElementById("summary-rating");
    var countEl = document.getElementById("summary-count");
    if (!ratingEl || !countEl) return;

    var userReviews = getSavedUserReviews();
    var totalCount = BASE_COUNT + userReviews.length;
    var userSum = userReviews.reduce(function (sum, rev) {
      return sum + (Number(rev.rating) || 0);
    }, 0);
    var weightedAvg = (BASE_AVG * BASE_COUNT + userSum) / totalCount;

    ratingEl.textContent = weightedAvg.toFixed(1) + "★ Rating";
    countEl.textContent = totalCount + " Reviews";
  }

  function renderReviewsList() {
    var listEl = document.getElementById("reviews-list");
    var emptyEl = document.getElementById("reviews-empty");
    var sortEl = document.getElementById("review-sort");
    var filterEl = document.getElementById("review-star-filter");
    if (!listEl || !emptyEl || !sortEl || !filterEl) return;

    var sortVal = sortEl.value;
    var starVal = filterEl.value;

    var items = getAllReviews().filter(function (rev) {
      if (starVal === "all") return true;
      return Number(rev.rating) === Number(starVal);
    });

    items.sort(function (a, b) {
      if (sortVal === "oldest") return a.timestamp - b.timestamp;
      if (sortVal === "highest") return b.rating - a.rating || b.timestamp - a.timestamp;
      if (sortVal === "lowest") return a.rating - b.rating || b.timestamp - a.timestamp;
      return b.timestamp - a.timestamp;
    });

    if (items.length === 0) {
      listEl.innerHTML = "";
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    listEl.innerHTML = items
      .map(function (rev) {
        return (
          '<article class="review-card">' +
          '<div class="review-card-top">' +
          '<span class="review-author">' + escapeHtml(rev.name) + "</span>" +
          '<span class="review-stars" aria-label="' + rev.rating + ' out of 5 stars">' +
          renderStars(rev.rating) +
          "</span>" +
          "</div>" +
          '<p class="review-comment">' + escapeHtml(rev.comment) + "</p>" +
          '<span class="review-date">' + escapeHtml(rev.dateLabel) + "</span>" +
          "</article>"
        );
      })
      .join("");
  }

  function paintStarPicker(hoverVal) {
    var starButtons = document.querySelectorAll(".star-btn");
    var hintEl = document.getElementById("star-hint");
    var activeVal = hoverVal || selectedRating;

    starButtons.forEach(function (btn) {
      var val = Number(btn.getAttribute("data-rate"));
      btn.classList.toggle("is-lit", val <= selectedRating);
      btn.classList.toggle("is-hover", hoverVal > 0 && val <= hoverVal);
      btn.setAttribute("aria-pressed", String(val === selectedRating));
    });

    if (hintEl) {
      hintEl.textContent = activeVal > 0 ? activeVal + " / 5 stars" : "Choose 1 to 5 stars";
    }
  }

  function initStarPicker() {
    var picker = document.getElementById("star-picker");
    if (!picker) return;

    var buttons = picker.querySelectorAll(".star-btn");
    buttons.forEach(function (btn) {
      var rate = Number(btn.getAttribute("data-rate"));

      btn.addEventListener("mouseenter", function () {
        paintStarPicker(rate);
      });

      btn.addEventListener("click", function () {
        selectedRating = rate;
        paintStarPicker(0);
        var feedbackEl = document.getElementById("review-form-feedback");
        if (feedbackEl && feedbackEl.classList.contains("is-error")) {
          feedbackEl.textContent = "";
          feedbackEl.className = "review-form-feedback";
        }
      });

      btn.addEventListener("keydown", function (event) {
        var nextRate = null;
        if (event.key === "ArrowRight" || event.key === "ArrowUp") {
          nextRate = Math.min(5, (selectedRating || rate) + 1);
        } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
          nextRate = Math.max(1, (selectedRating || rate) - 1);
        }
        if (nextRate !== null) {
          event.preventDefault();
          selectedRating = nextRate;
          paintStarPicker(0);
          var targetBtn = picker.querySelector('.star-btn[data-rate="' + nextRate + '"]');
          if (targetBtn) targetBtn.focus();
        }
      });
    });

    picker.addEventListener("mouseleave", function () {
      paintStarPicker(0);
    });
  }

  function initReviewForm() {
    var form = document.getElementById("write-review-form");
    var nameInput = document.getElementById("review-name");
    var commentInput = document.getElementById("review-comment");
    var feedbackEl = document.getElementById("review-form-feedback");
    if (!form || !nameInput || !commentInput || !feedbackEl) return;

    var clearError = function () {
      if (feedbackEl.classList.contains("is-error")) {
        feedbackEl.textContent = "";
        feedbackEl.className = "review-form-feedback";
      }
    };
    nameInput.addEventListener("input", clearError);
    commentInput.addEventListener("input", clearError);

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = nameInput.value.trim();
      var comment = commentInput.value.trim();

      if (!name) {
        feedbackEl.textContent = "Please enter your name.";
        feedbackEl.className = "review-form-feedback is-error";
        nameInput.focus();
        return;
      }

      if (selectedRating < 1 || selectedRating > 5) {
        feedbackEl.textContent = "Please choose a star rating.";
        feedbackEl.className = "review-form-feedback is-error";
        return;
      }

      if (!comment) {
        feedbackEl.textContent = "Please write your comment.";
        feedbackEl.className = "review-form-feedback is-error";
        commentInput.focus();
        return;
      }

      var userReviews = getSavedUserReviews();
      var minNewestTs = Date.UTC(2026, 10, 13);
      var highestExistingTs = userReviews.reduce(function (maxTs, rev) {
        return Math.max(maxTs, Number(rev.timestamp) || 0);
      }, minNewestTs);

      var newReview = {
        id: "rev-" + Date.now(),
        name: name,
        rating: selectedRating,
        comment: comment,
        dateLabel: formatTodayLabel(),
        timestamp: Math.max(Date.now(), highestExistingTs + 1)
      };

      userReviews.unshift(newReview);
      window.MVPageCommon.writeStorage(REVIEWS_KEY, userReviews);

      var filterEl = document.getElementById("review-star-filter");
      if (filterEl && filterEl.value !== "all" && Number(filterEl.value) !== newReview.rating) {
        filterEl.value = "all";
      }
      var sortEl = document.getElementById("review-sort");
      if (sortEl && sortEl.value === "oldest") {
        sortEl.value = "newest";
      }

      form.reset();
      selectedRating = 0;
      paintStarPicker(0);
      updateSummary();
      renderReviewsList();

      feedbackEl.textContent = "Thank you! Your review is posted.";
      feedbackEl.className = "review-form-feedback is-success";
      window.MVPageCommon.showToast("Review submitted by " + name + "!");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    updateSummary();
    renderReviewsList();
    initStarPicker();
    initReviewForm();

    var sortEl = document.getElementById("review-sort");
    var filterEl = document.getElementById("review-star-filter");
    if (sortEl) sortEl.addEventListener("change", renderReviewsList);
    if (filterEl) filterEl.addEventListener("change", renderReviewsList);
  });
})();
