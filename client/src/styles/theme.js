import { createGlobalStyle } from 'styled-components';

export const theme = {
  colors: {
    background: '#333',
    cardBg: '#3a3a3a',
    text: '#ddd',
    textLight: 'lightskyblue',
    textMuted: '#808080',
    danger: 'rgb(196, 23, 0)',
    border: 'rgba(255, 255, 255, 6.1%)',
    hover: 'rgba(255, 255, 255, 2.5%)',
    success: '#4caf50',
    warning: '#ff9800'
  },
  sizes: {
    thumbnailHeight: '90px',
    leftPadding: '20px',
    headerHeight: '50px'
  }
};

export const GlobalStyles = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    background-color: ${theme.colors.background};
    color: ${theme.colors.text};
    line-height: 1.5;
  }

  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: #222;
  }

  ::-webkit-scrollbar-thumb {
    background: #555;
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: #666;
  }

  .clickable {
    cursor: pointer;
    user-select: none;
  }

  .clickable:hover {
    opacity: 0.8;
  }
`;

export default theme;