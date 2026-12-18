// Original catalogue illustrations. Uploaded photos are analyzed separately.
function artwork(n) {
  const shapes = [
    "M114 35l20-7q16 16 32 0l20 7 42 23-18 36-24-12 3 81h-78l3-81-24 12-18-36Z",
    "M111 22h78l13 144h-39L150 69l-13 97H98Z",
    "M109 37l22-9q19 16 38 0l22 9 18 12 19 100-25 5-20-73 7 80h-80l7-80-20 73-25-5L91 49Z",
    "M123 25h10q17 23 34 0h10l13 37-21 20 35 74q-51 21-108 0l35-74-21-20Z",
    "M106 35l31-13h26l31 13 24 101-23 4-15-63 10 90h-80l10-90-15 63-23-4Z",
    "M35 114q58 16 120 2t111 10l-6 14q-81 20-220-1ZM60 118L80 59l34 3-14 58ZM176 116l22-43 30 10-18 33Z",
    "M115 36l22-10h26l22 10 36 20-11 34-25-8 6 80h-82l6-80-25 8-11-34Z",
    "",
    "M69 65h162l8 83-15 13H76l-15-13Z",
    "M160 27h68l9 112-7 13H57q-7-29 30-36l51-20Z",
  ];
  const details = [
    "M129 30q21 33 42 0M112 154h76M81 57l17 32m121-32-17 32",
    "M112 33h77M126 34q-2 21-17 23m65-23q2 21 17 23m-41-24v28m-49 96h36m26 0h36",
    "M130 30q20 30 40 0m-57 121h75M79 139l20 5m122-5-20 5M115 82l68 0m-68-8h68",
    "M130 81h40m-40 6h40m-63 62q44 14 86 0",
    "M136 24l15 48 14-48M125 31l-2 17 28 24 26-24-2-17M151 72v95m-29-44 17-17m22 0 17 17",
    "M44 130q120 16 213 0M77 74l30 3m86 8 27 8",
    "M138 27l12 20 13-20M128 32l4 25 18-10 18 10 4-25M150 47v114m9-87h19v16l-10 5-9-5Z",
    "",
    "M70 75q80 64 160 0M140 103h20v16h-20ZM74 148h152",
    "M164 39h63m-68 18h24m-28 12h23m-28 12h23m-28 12h23M60 140h173",
  ];
  const shoe = `<g transform="rotate(-12 150 100)" stroke="#162754" stroke-width="2" stroke-linejoin="round">
    <path fill="#243461" d="M31 122Q52 106 84 96L163 50Q180 88 230 66L243 51L260 73L271 125L243 150L90 151L37 142Z"/>
    <path fill="#f8fbff" d="M28 124Q35 108 78 104L136 68L133 48Q150 41 167 64Q203 101 246 63Q260 78 262 116L234 135L123 147Z"/>
    <path fill="url(#mesh)" d="M33 121L121 90L139 103L108 138Z M125 132L170 84L208 97L188 126Z"/>
    <path fill="url(#blue)" d="M29 120Q74 100 107 110L83 119L104 137L34 131ZM103 138Q144 87 159 76L178 87L137 136ZM180 133Q202 90 255 84L266 122Z"/>
    <path fill="#c9d9fa" d="M70 105L144 59L159 74L95 115ZM224 121L238 99L259 93L267 117Z"/>
    <path fill="#ff9252" d="M120 118L194 99L179 112L133 127ZM238 65L245 46L255 50L249 70Z"/>
    <path fill="#172952" d="M24 128Q55 151 146 137L269 120L266 144L237 151H81L30 142Z"/>
    <path fill="white" d="M23 120Q55 142 124 129T208 122L269 113L272 135L231 144L164 141Q128 151 67 144Q22 141 23 120Z"/>
    <path fill="#c1cdf3" d="M25 127Q70 148 136 134T211 128L271 119L272 134L220 143L168 138Q113 151 47 140Z" stroke="none"/>
    <path stroke-width="4" stroke-linecap="round" d="M95 91l12 11m1-19 12 11m1-19 12 11m1-19 12 11M208 135l48-8"/>
    <path stroke="#fff" stroke-width="2" stroke-linecap="round" d="M95 91l12 11m1-19 12 11m1-19 12 11m1-19 12 11"/>
  </g>`;
  return `<svg aria-hidden="true" viewBox="0 0 300 190"><defs>
  <linearGradient id="blue" x2=".85" y2="1"><stop stop-color="#608bff"/><stop offset=".64" stop-color="#284fec"/><stop offset="1" stop-color="#15399a"/></linearGradient>
  <pattern id="mesh" patternUnits="userSpaceOnUse" width="4" height="4"><circle fill="#617bb4" cx="2" cy="2" r=".9"/></pattern>
  </defs><ellipse cx="150" cy="173" rx="95" ry="6" fill="#284ea5" opacity=".11"/>
  ${n == 7 ? shoe : `<g stroke-linejoin="round" stroke="#1b3265" stroke-width="2.5">${n == 8 ? '<path fill="none" stroke-width="9" d="M111 70C111 7 189 7 189 70"/>' : ""}<path fill="url(#blue)" d="${shapes[n]}"/><path fill="none" stroke="#d6e5ff" stroke-width="2" d="${details[n]}"/></g>`}</svg>`;
}
