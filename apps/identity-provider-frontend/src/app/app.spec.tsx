/* eslint-disable @typescript-eslint/no-unsafe-call  -- unit tests */
import { render } from '@testing-library/react';

import App from './app';

describe('App', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<App />);
    expect(baseElement).toBeTruthy();
  });
});
/* eslint-enable @typescript-eslint/no-unsafe-call  -- unit tests */
