import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { resetWorkspaceData } from '../db/database';
import { useAppStore } from '../store/useAppStore';

describe('SplitSync Workspace Integration', () => {
  beforeEach(async () => {
    window.history.pushState({}, '', '/board');
    await resetWorkspaceData();
    useAppStore.setState({ isOnline: true, activeSprint: 'All Sprints', commandOpen: false });
  });

  it('drops user directly into the Kanban board with seeded tasks', async () => {
    render(<App />);
    expect(await screen.findByTestId('column-backlog')).toBeInTheDocument();
    expect(screen.getByTestId('column-done')).toBeInTheDocument();
    expect(await screen.findByTestId('task-card-SS-104')).toBeInTheDocument();
  });

  it('switches between Board, List, and Timeline views', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByTestId('task-card-SS-104');

    await user.click(screen.getByRole('link', { name: /list/i }));
    expect(await screen.findByRole('table')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /timeline/i }));
    expect(await screen.findByText(/task roadmap/i)).toBeInTheDocument();
  });

  it('toggles offline mode and opens URL-synced task drawer', async () => {
    const user = userEvent.setup();
    render(<App />);
    const card = await screen.findByTestId('task-card-SS-104');

    await user.click(screen.getByTestId('network-toggle-btn'));
    expect(screen.getByTestId('network-toggle-btn')).toHaveTextContent(/offline/i);

    await user.click(card);
    expect(await screen.findByTestId('task-drawer')).toBeInTheDocument();
    expect(window.location.search).toContain('task=SS-104');
  });
});
