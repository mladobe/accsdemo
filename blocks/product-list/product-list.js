export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    const cell = row.querySelector(':scope > div') || row;
    while (cell.firstElementChild) li.append(cell.firstElementChild);
    ul.append(li);
  });
  block.replaceChildren(ul);
}
