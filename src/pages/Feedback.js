import { useState } from "react";
import "./Feedback.css";

const whatsappNumber = "919503559814";
const ratingLabels = {
  1: "Needs improvement",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
};

function Feedback() {
  const [rating, setRating] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get("name") || "Anonymous";
    const feedback = formData.get("feedback");
    const message = [
      "Hello, I would like to share feedback with Ramesh Kumar Pukharaj Porwal Jewellers.",
      `Rating: ${rating}/5 (${ratingLabels[rating]})`,
      `Name: ${name}`,
      `Feedback: ${feedback}`,
    ].join("\n");
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    setWhatsappUrl(url);
    setSubmitted(true);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="feedback-page">
      <header className="feedback-heading">
        <p className="feedback-eyebrow">RAMESH KUMAR PUKHARAJ PORWAL JEWELLERS</p>
        <h1>Your feedback matters.</h1>
        <p>Tell us about your experience with our jewellery and service.</p>
      </header>

      <section className="feedback-panel">
        {submitted ? (
          <div className="feedback-success" role="status">
            <span className="feedback-success-mark" aria-hidden="true">&#10003;</span>
            <h2>Thank you for your feedback.</h2>
            <p>Your message is ready to send to our team on WhatsApp.</p>
            <a
              className="feedback-submit"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              Continue to WhatsApp <span aria-hidden="true">↗</span>
            </a>
          </div>
        ) : (
          <form className="feedback-form" onSubmit={handleSubmit}>
            <fieldset className="feedback-rating-group">
              <legend>How was your experience?</legend>
              <div className="feedback-stars">
                {[1, 2, 3, 4, 5].map((value) => (
                  <label
                    className={`feedback-star-option ${
                      Number(rating) >= value ? "selected" : ""
                    }`}
                    key={value}
                  >
                    <input
                      type="radio"
                      name="rating"
                      value={value}
                      checked={rating === String(value)}
                      onChange={(event) => setRating(event.target.value)}
                      required
                    />
                    <span className="feedback-star" aria-hidden="true">&#9733;</span>
                    <span className="feedback-visually-hidden">
                      {value} {value === 1 ? "star" : "stars"}
                    </span>
                  </label>
                ))}
              </div>
              <p className="feedback-rating-caption">
                {rating ? ratingLabels[rating] : "Select a rating from 1 to 5 stars"}
              </p>
            </fieldset>

            <label className="feedback-field">
              Your name <span>Optional</span>
              <input name="name" type="text" autoComplete="name" />
            </label>

            <label className="feedback-field">
              Your feedback
              <textarea
                name="feedback"
                rows="5"
                placeholder="What went well, or what could we improve?"
                required
              />
            </label>

            <button className="feedback-submit" type="submit">
              Send feedback <span aria-hidden="true">↗</span>
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

export default Feedback;