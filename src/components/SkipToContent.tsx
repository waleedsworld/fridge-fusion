/**
 * "Skip to main content" link — the first focusable element on the page.
 * Visually hidden until focused, letting keyboard and screen-reader users
 * bypass the header/navigation and jump straight to the main landmark.
 *
 * Requires a matching element with id="main-content" on the page.
 */
const SkipToContent = () => {
  return (
    <a href="#main-content" className="skip-to-content">
      Skip to main content
    </a>
  );
};

export default SkipToContent;
