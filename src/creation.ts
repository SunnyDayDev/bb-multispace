const maxDelay = 3000;

// BB broadcasts project IDs to every client. Only the creating window also
// completes the local request and selects that ID in new-thread compose.
export class ProjectCreation {
  private projects = new Map<string, number>();
  private selection?: { id: string; at: number };
  private response?: { start: number; end: number };

  constructor(private readonly add: (id: string) => void) {}

  request(start: number, end: number) {
    this.response = { start, end };
    this.match();
  }

  created(id: string, at: number) {
    for (const [key, time] of this.projects)
      if (at - time > maxDelay) this.projects.delete(key);
    this.projects.set(id, at);
    this.match();
  }

  select(id: string, at: number) {
    // One response can explain only the first selection that followed it.
    if (
      this.response &&
      this.selection &&
      this.selection.at >= this.response.end
    )
      this.response = undefined;
    this.selection = { id, at };
    this.match();
  }

  private match() {
    if (!this.selection || !this.response) return;
    const { id, at } = this.selection;
    const { start, end } = this.response;
    const created = this.projects.get(id);
    if (
      created === undefined ||
      created < start ||
      Math.abs(created - end) > maxDelay ||
      at < end ||
      at - end > maxDelay
    )
      return;
    this.response = undefined;
    this.selection = undefined;
    this.projects.clear();
    this.add(id);
  }
}
