import { globalCss, keyframes } from '../styles/stitches.config'

const fonts = {
  '@font-face': [
    {
      fontFamily: 'ObjektivMk1Thin',
      src: `
      local("ObjektivMk1_W_Th"),
      url("/fonts/ObjektivMk1_W_Th.woff2") format("woff2"),
      url("/fonts/ObjektivMk1_W_Th.woff") format("woff"),
      url("/fonts/ObjektivMk1_Th.ttf") format("truetype")`,
    },
    {
      fontFamily: 'ObjektivMk1Medium',
      src: `
      local("Objektiv Mk1 W03 Medium"),
      url("/fonts/Objektiv Mk1 W03 Medium.woff2") format("woff2"),
      url("/fonts/Objektiv Mk1 W03 Medium.woff") format("woff"),
      url("/fonts/Objektiv Mk1 W03 Medium.ttf") format("truetype")
      `,
    },
    {
      fontFamily: 'ObjektivMk1XBold',
      src: `
      local("Objektiv Mk1 W03 XBold"),
      url("/fonts/Objektiv Mk1 W03 XBold.woff2") format("woff2"),
      url("/fonts/Objektiv Mk1 W03 XBold.woff") format("woff"),
      url("/fonts/Objektiv Mk1 W03 XBold.ttf") format("truetype")
      `,
    },
  ],
}

const fadeInUp = keyframes({
  '0%': { transform: 'translateY(50px)', opacity: 0 },
  '100%': { transform: 'translateY(0)', opacity: 1 },
})

const resets = {
  '*': {
    boxSizing: 'border-box',
    padding: 0,
    margin: 0,
  },

  ul: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },

  p: {
    margin: 0,
    padding: 0,
  },

  'button, input': {
    background: 'none',
    color: 'inherit',
    border: 'none',
    padding: 0,
    font: 'inherit',
    cursor: 'pointer',
    outline: 'inherit',
    transition: '0.21s',
  },
}

/*
 * Using normalize.css v8.0.1: https://github.com/necolas/normalize.css/blob/8.0.1/normalize.css
 */

const normalizeCss = {
  /* Document
   ========================================================================== */

  /**
   * 1. Correct the line height in all browsers.
   * 2. Prevent adjustments of font size after orientation changes in iOS.
   */

  html: {
    lineHeight: 1.15, // 1
    textSizeAdjust: '100%', // 2
  },

  /* Sections
   ========================================================================== */

  /**
   * Remove the margin in all browsers.
   */
  body: {
    margin: 0,
  },

  /**
   * Render the `main` element consistently in IE.
   */
  main: {
    display: 'block',
  },

  /* Grouping content
   ========================================================================== */

  /**
   * 1. Add the correct box sizing in Firefox.
   * 2. Show the overflow in Edge and IE.
   */

  hr: {
    boxSizing: 'content-box', // 1
    height: '0', // 1
    overflow: 'visible', // 2
  },

  /**
   * 1. Correct the inheritance and scaling of font size in all browsers.
   * 2. Correct the odd `em` font sizing in all browsers.
   */

  pre: {
    fontFamily: 'monospace', // 1
    fonSize: '1em', // 2
  },

  /* Text-level semantics
   ========================================================================== */

  /**
   * Remove the gray background on active links in IE 10.
   */

  a: {
    backgroundColor: 'transparent',
  },

  /**
   * 1. Remove the bottom border in Chrome 57-
   * 2. Add the correct text decoration in Chrome, Edge, IE, Opera, and Safari.
   */

  'abbr[title]': {
    borderBottom: 'none', // 1
    textDecoration: 'underline dotted', // 2
  },

  /**
   * Add the correct font weight in Chrome, Edge, and Safari.
   */
  'b, strong': {
    fontWeight: 'bolder',
    fontFamily: 'ObjektivMk1XBold',
  },

  /**
   * 1. Correct the inheritance and scaling of font size in all browsers.
   * 2. Correct the odd `em` font sizing in all browsers.
   */
  'code, kbd, samp': {
    fontFamily: 'monospace', // 1
    fontSize: '1em', // 2
  },

  /**
   * Add the correct font size in all browsers.
   */
  small: {
    fontSize: '80%',
  },

  /**
   * Prevent `sub` and `sup` elements from affecting the line height in
   * all browsers.
   */
  'sub, sup': {
    fontSize: '75%',
    lineHeight: 0,
    position: 'relative',
    verticalAlign: 'baseline',
  },

  sub: {
    bottom: '-0.25em',
  },

  sup: {
    top: '-0.5em',
  },

  /* Embedded content
   ========================================================================== */

  /**
   * Remove the border on images inside links in IE 10.
   */
  img: {
    borderStyle: 'none',
  },

  /* Forms
   ========================================================================== */

  /**
   * 1. Change the font styles in all browsers.
   * 2. Remove the margin in Firefox and Safari.
   */
  'button, input, optgroup, select, textarea': {
    fontFamily: 'inherit', // 1
    fontSize: '100%', // 1
    lineHeight: 1.15, // 1
    margin: 0, // 2
  },

  /**
   * Show the overflow in IE.
   * 1. Show the overflow in Edge.
   */
  'button, input': {
    overflow: 'visible',
  },

  /**
   * Remove the inheritance of text transform in Edge, Firefox, and IE.
   * 1. Remove the inheritance of text transform in Firefox.
   */

  'button, select': {
    // 1
    textTransform: 'none',
  },

  /**
   * Correct the inability to style clickable types in iOS and Safari.
   */

  'button, [type="button"], [type="reset"], [type="submit"]': {
    appearance: 'button',
  },

  /**
   * Remove the inner border and padding in Firefox.
   */

  'button::-moz-focus-inner, [type="button"]::-moz-focus-inner, [type="reset"]::-moz-focus-inner, [type="submit"]::-moz-focus-inner':
    {
      borderStyle: 'none',
      padding: 0,
    },

  /**
   * Restore the focus styles unset by the previous rule.
   */

  'button:-moz-focusring, [type="button"]:-moz-focusring, [type="reset"]:-moz-focusring, [type="submit"]:-moz-focusring':
    {
      outline: '1px dotted ButtonText',
    },

  /**
   * Correct the padding in Firefox.
   */

  fieldset: {
    padding: '0.35em 0.75em 0.625em',
  },

  /**
   * 1. Correct the text wrapping in Edge and IE.
   * 2. Correct the color inheritance from `fieldset` elements in IE.
   * 3. Remove the padding so developers are not caught out when they zero out
   *    `fieldset` elements in all browsers.
   */

  legend: {
    boxSizing: 'border-box', // 1
    color: 'inherit', // 2
    display: 'table', // 1
    maxWidth: '100%', // 1
    padding: 0, // 3
    whiteSpace: 'normal', // 1
  },

  /**
   * Add the correct vertical alignment in Chrome, Firefox, and Opera.
   */

  progress: {
    verticalAlign: 'baseline',
  },

  /**
   * Remove the default vertical scrollbar in IE 10+.
   */

  textarea: {
    overflow: 'auto',
  },

  /**
   * 1. Add the correct box sizing in IE 10.
   * 2. Remove the padding in IE 10.
   */

  '[type="checkbox"], [type="radio"]': {
    boxSizing: 'border-box', // 1
    padding: 0, // 2
  },

  /**
   * Correct the cursor style of increment and decrement buttons in Chrome.
   */

  '[type="number"]::-webkit-inner-spin-button, [type="number"]::-webkit-outer-spin-button':
    {
      height: 'auto',
    },

  /**
   * 1. Correct the odd appearance in Chrome and Safari.
   * 2. Correct the outline style in Safari.
   */

  '[type="search"]': {
    appearance: 'textfield', // 1
    outlineOffset: '-2px', // 2
  },

  /**
   * Remove the inner padding in Chrome and Safari on macOS.
   */

  '[type="search"]::-webkit-search-decoration': {
    appearance: 'none',
  },

  /**
   * 1. Correct the inability to style clickable types in iOS and Safari.
   * 2. Change font properties to `inherit` in Safari.
   */

  '::-webkit-file-upload-button': {
    appearance: 'button', // 1
    font: 'inherit', // 2
  },

  /* Interactive
   ========================================================================== */

  /**
   * Add the correct display in Edge, IE 10+, and Firefox.
   */

  details: {
    display: 'block',
  },

  /**
   * Add the correct display in all browsers.
   */

  summary: {
    display: 'list-item',
  },

  /* Misc
   ========================================================================== */

  /**
   * Add the correct display in IE 10+.
   */

  template: {
    display: 'none',
  },

  /**
   * Add the correct display in IE 10.
   */

  '[hidden]': {
    display: 'none',
  },

  'span.tooltip-coming-soon': {
    position: 'absolute',
    bottom: '120%',
    padding: '4px 8px 4px 8px',
    maxWidth: 'fit-content',
    fontFamily: 'ObjektivMk1Medium',
    backgroundColor: '#fff',
    borderRadius: ' 4px',
    fontSize: ' 12px',
    color: '#000000',
    display: 'none',
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions -- css only
    animation: `${fadeInUp} 0.1s linear`,
    '&:after': {
      position: 'absolute',
      content: '',
      top: '100%',
      left: '50%',
      transform: 'translate(-50%, 0px)',
      borderTop: '5px solid #fff',
      borderRight: '5px solid transparent',
      borderBottom: '5px solid transparent',
      borderLeft: '5px solid transparent',
    },
  },

  button: {
    position: 'relative',
    '&:hover': {
      '& > span.tooltip-coming-soon': {
        display: 'block',
      },
    },
  },

  ol: {
    counterReset: 'item',
    listStyleType: 'none',
    '> li': {
      display: 'table',
      counterIncrement: 'item',
      margin: '10px 0px 10px',
      '&:before': {
        content: 'counters(item, ".") ". "',
        display: 'table-cell',
        paddingRight: '0.6em',
      },
    },
  },

  'li, ol': {
    '> li': {
      margin: 0,
      '&:before': {
        fontFamily: 'ObjektivMk1Medium',
      },
    },
  },

  'ul.alpha-list': {
    counterReset: 'list',
    '> li': {
      margin: '10px 30px',
      listStyle: 'none',
      position: 'relative',
      '&:before': {
        counterIncrement: 'list',
        content: '"("counter(list, lower-alpha) ")"',
        position: 'absolute',
        left: '-30px',
        fontFamily: 'ObjektivMk1Medium',
      },
    },
  },

  'ul.roman-numeric-list': {
    counterReset: 'list',
    '> li': {
      margin: '10px 30px',
      listStyle: 'none',
      position: 'relative',
      '&:before': {
        counterIncrement: 'list',
        content: '"("counter(list, lower-roman) ")"',
        position: 'absolute',
        left: '-30px',
        fontFamily: 'ObjektivMk1Medium',
      },
    },
  },

  '::-webkit-scrollbar': {
    width: '5px',
    border: 'none',
    background: 'transparent',
  },

  '::-webkit-scrollbar-track': {
    '-webkit-box-shadow': 'inset 0 0 6px rgba(0,0,0,0)',
    width: '10px',
    border: 'none',
    background: 'transparent',
  },

  '::-webkit-scrollbar-thumb': {
    backgroundColor: '$colorBrand',
    outline: '1px solid $colorSecondary',
    borderRadius: '10px',
  },
}

const defaultStyles = {
  'html,body': {
    height: '100%',
    fontSize: '$fontMedium',
    color: '$colorPrimary',
    fontFamily: `$ObjektivMk1Thin,'sans-serif'`,
    lineHeight: 1.6,
  },

  'html > body > div:first-child  ': {
    height: '100%',
  },

  '.app': {
    width: '100%',
    height: '100%',
  },

  '.modal': {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    flexContainerJustifyAlign: 'center',
    minHeight: '476px',
  },

  '.page': {
    width: '100%',
    minHeight: '100%',
    backgroundColor: '$colorBrand',
    flexContainerJustifyAlign: 'center',

    '@sm': {
      height: '100%',
    },
  },

  iframe: {
    borderWidth: '0',
  },

  '.container': {
    border: '1px solid $colorQuaternary',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    flexContainerJustifyAlign: 'center',
    paddingBlock: '48px 84px',
    width: '100%',
    maxWidth: '648px',
    position: 'relative',

    '@sm': {
      padding: '24px 24px 84px',
    },
  },

  '.main-wrapper': {
    width: '100%',
    height: '100%',

    '> .no-border': {
      border: 'none !important',
    },
  },

  a: {
    color: '$colorPrimary',
    transition: '0.5s',
    '&:hover': {
      color: '$colorSecondary',
    },
  },
  form: {
    width: '100%',
  },
  '.icon-right': {
    marginLeft: '5px',
  },
  '.icon-left': {
    marginRight: '5px',
  },

  '.wallet-address': {
    wordBreak: 'break-word',
    fontSize: '$fontSmall',
  },
  // helpers
  '.colorBrand': {
    color: '$colorBrand',
  },
  '.colorPrimary': {
    color: '$colorPrimary',
  },
  '.colorSecondary': {
    color: '$colorSecondary',
  },
  '.colorTertiary': {
    color: '$colorTertiary',
  },
  '.colorQuaternary': {
    color: '$colorQuaternary',
  },

  //For error page
  '.generic-error-container': {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    textAlign: 'center',
    border: '1px solid #4b4b4b',
    borderRadius: '8px',
    padding: '48px 48px',
    maxWidth: '648px',
    width: '100%',
    boxSizing: 'border-box',
    gap: '32px',
  },

  '.message-container': {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },

  '.title': {
    fontSize: '30px',
    marginBlock: '36px',
    fontWeight: '250',
  },

  '.subTitle': {
    fontSize: '16px',
    color: '#7e7e7e',
    marginBottom: '80px',
    fontWeight: '300',
  },

  '.poweredby': {
    color: '#767676',
    fontSize: '12px',
    marginTop: '24px',
    display: 'flex',
    fontWeight: '400',
    justifyContent: 'center',
    alignItems: 'center',
  },
}

export const globalStyles = globalCss({
  ...normalizeCss,
  ...fonts,
  ...resets,
  ...defaultStyles,
})
