export function revealOnScroll(
  elements: NodeListOf<HTMLElement>,
  { stagger = 0, animateVisible = false } = {},
) {
  if (
    !("IntersectionObserver" in window) ||
    !window.matchMedia("(prefers-reduced-motion: no-preference)").matches
  ) {
    return;
  }

  const reveal = (element: HTMLElement, index: number) => {
    if (stagger) {
      element.style.setProperty("--reveal-delay", `${Math.min(index, 3) * stagger}ms`);
    }
    element.classList.remove("reveal-pending");
    element.classList.add("revealed");
  };

  const observer = new IntersectionObserver((entries) => {
    const entering = entries.filter(({ isIntersecting }) => isIntersecting);
    entering.forEach(({ target }, index) => {
      reveal(target as HTMLElement, index);
      observer.unobserve(target);
    });
  });

  let visibleIndex = 0;
  elements.forEach((element) => {
    const { top, bottom } = element.getBoundingClientRect();
    if (top >= window.innerHeight) {
      element.classList.add("reveal-pending");
      observer.observe(element);
    } else if (animateVisible && bottom > 0) {
      reveal(element, visibleIndex++);
    }
  });
}
