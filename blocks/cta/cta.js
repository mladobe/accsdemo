export default function decorate(block) {
  const links = block.querySelectorAll('a');
  links.forEach((a, i) => {
    a.classList.add(i === 0 ? 'cta-primary' : 'cta-secondary');
  });
}
