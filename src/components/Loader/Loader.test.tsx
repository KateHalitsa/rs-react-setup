import { render, screen } from '@testing-library/react';
import Loader from './Loader';

describe('Loader', () => {
  it('rрендерится спиннер с aria-label="Loading" (getByLabelText)', () => {
    render(<Loader variant={'fullscreen'} />);

    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
  });

  it.each(['fullscreen', 'overlay'] as const)('%s рендерит спиннер', (variant) => {
    render(<Loader variant={variant} />);

    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
  });
});
