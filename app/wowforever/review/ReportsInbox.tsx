"use client";

import RunReports from "../../dungeon-runs/RunReports";

export default function ReportsInbox() {
  return <RunReports admin signedIn target={null} close={() => {}} />;
}
