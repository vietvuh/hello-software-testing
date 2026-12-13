import { screen, waitFor } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { Route, Routes } from 'react-router';

import { ReturnPathContext, type ReturnPath } from './returnPath';

import { AppLayout } from '@/layouts/AppLayout';
import { signedIn } from '@/test/authStub';
import { renderWithProviders } from '@/test/utils';

const landingShown = vi.fn();
const cleared = vi.fn();

function Landing() {
  landingShown();
  return <p>landing page</p>;
}

/** A login that has just finished and wants `initial`. */
function Pending({ initial, children }: { initial?: ReturnPath; children: ReactNode }) {
  const [returnPath, setReturnPath] = useState(initial);
  const clear = () => {
    cleared();
    setReturnPath(undefined);
  };
  return <ReturnPathContext value={{ returnPath, clear }}>{children}</ReturnPathContext>;
}

const open = (initial?: ReturnPath) =>
  renderWithProviders(
    <Pending initial={initial}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Landing />} />
          <Route path="profile" element={<p>profile page</p>} />
        </Route>
      </Routes>
    </Pending>,
    { auth: signedIn },
  );

describe('useReturnAfterLogin', () => {
  it('goes to the return path without showing the landing page, then forgets it', async () => {
    open('/profile');
    expect(await screen.findByText('profile page')).toBeInTheDocument();
    expect(landingShown).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(cleared).toHaveBeenCalled();
    });
  });

  it('leaves the page alone when there is no return path', () => {
    open();
    expect(screen.getByText('landing page')).toBeInTheDocument();
    expect(cleared).not.toHaveBeenCalled();
  });
});
