import React from 'react';
import { BRAND_NAME, BRAND_COLORS } from '../../config/brand';

/**
 * Brand wordmark: "K2" in navy, "Pure" in blue (matches the K2 Pure logo).
 * On dark backgrounds the whole name is white with a light-blue "Pure".
 */
export const StyledAppName = ({ className = "", style = {}, darkTheme = false }) => {
  const [first, ...rest] = BRAND_NAME.split(' ');
  const second = rest.join(' ');

  return (
    <span className={className} style={style}>
      <span style={{ color: darkTheme ? '#FFFFFF' : BRAND_COLORS.navy }}>{first}</span>
      {second && (
        <span style={{ color: darkTheme ? '#93C5FD' : BRAND_COLORS.blue }}>{` ${second}`}</span>
      )}
    </span>
  );
};

export default StyledAppName;
