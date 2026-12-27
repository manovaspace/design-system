import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Avatar, AvatarFallback } from "../../avatar.js";
import { Button } from "../../button.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../dropdown-menu.js";
import { HomeIcon, PackageIcon, WalletIcon } from "../../icons.js";
import { NavMobileSheet } from "./nav-mobile-sheet.js";
import { NavRail } from "./nav-rail.js";
import { type NavItemConfig, NavTree } from "./nav-tree.js";
import { ShellHeader } from "./shell-header.js";

const NAV_ITEMS: NavItemConfig[] = [
  { key: "home", label: "Overview", href: "/", icon: HomeIcon },
  {
    key: "finance",
    label: "Finance",
    href: "/finance",
    icon: WalletIcon,
    badge: 3,
  },
  {
    key: "inventory",
    label: "Inventory",
    href: "/inventory",
    icon: PackageIcon,
  },
];

function AdaptiveShellDemo() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-[360px] overflow-hidden rounded-xl border border-border bg-background">
      <NavRail
        brand={<span className="text-sm font-semibold">Manova Orbit</span>}
      >
        <NavTree items={NAV_ITEMS} currentPath="/finance" />
      </NavRail>
      <div className="flex min-w-0 flex-1 flex-col">
        <ShellHeader
          label="Workspace"
          title="Finance"
          menuOpen={menuOpen}
          onMenuOpenChange={setMenuOpen}
          menuSheet={
            <NavMobileSheet
              open={menuOpen}
              onOpenChange={setMenuOpen}
              title="Navigation"
            >
              <NavTree
                items={NAV_ITEMS}
                currentPath="/finance"
                onNavigate={() => setMenuOpen(false)}
              />
            </NavMobileSheet>
          }
        />
        <main className="p-4 text-sm text-muted-foreground">
          Page body adapts beside NavRail on desktop and NavMobileSheet on
          mobile.
        </main>
      </div>
    </div>
  );
}

const meta = {
  title: "Components/Navigation/AdaptiveShell",
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <AdaptiveShellDemo />,
};

export const ConsoleDefault: Story = {
  render: function ConsoleDefaultStory() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
      <div className="flex min-h-[360px] overflow-hidden rounded-xl border border-border bg-background">
        <NavRail
          brand={
            <span className="text-sm font-semibold">Platform Console</span>
          }
        >
          <NavTree items={NAV_ITEMS} currentPath="/finance" />
        </NavRail>
        <div className="flex min-w-0 flex-1 flex-col">
          <ShellHeader
            variant="default"
            titleAs="span"
            title="Platform Console"
            menuOpen={menuOpen}
            onMenuOpenChange={setMenuOpen}
            userCard={
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2 px-2">
                    <Avatar className="size-7">
                      <AvatarFallback>AJ</AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">Alireza</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Language: English</DropdownMenuItem>
                  <DropdownMenuItem>Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          />
          <main className="p-6">
            <h1 className="text-2xl font-bold tracking-tight">Tenants</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Calm bordered header with account menu and single page h1.
            </p>
          </main>
        </div>
      </div>
    );
  },
};
