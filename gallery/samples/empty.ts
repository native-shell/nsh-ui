// Generated from `../pages/empty.tsx` and `tests/samples/empty.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyOverview() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="archive" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>No projects yet</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>
            You haven't created any projects yet. Get started by creating your
            first project.
          </Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <View class="flex-row gap-2">
          <Button icon="plus">
            <Text>Create project</Text>
          </Button>
          <Button variant="outline">
            <Text>Import project</Text>
          </Button>
        </View>
        <Button variant="link" size="sm">
          <Text>Learn more</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: ``,
  },

  icon: {
    tsx: `import { Text } from "nsh";
import { Icon } from "nsh-icon";
import { Inbox } from "nsh-icon-lucide";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "nsh-ui";

export function EmptyIcon() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={Inbox} size={24} />
        </EmptyMedia>
        <EmptyTitle>
          <Text>Inbox zero</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>New messages show up here.</Text>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}`,
    rust: ``,
  },

  avatars: {
    tsx: `import { Text } from "nsh";
import {
  Avatar,
  AvatarGroup,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "nsh-ui";

const team = ["Sofia Davis", "Jackson Lee", "Isabella Nguyen"];

export function EmptyAvatars() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <AvatarGroup size="lg" accessibilityLabel="Team">
            {team.map((name) => (
              <Avatar name={name} />
            ))}
          </AvatarGroup>
        </EmptyMedia>
        <EmptyTitle>
          <Text>No one is here yet</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Invite your team to work on this project together.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline" icon="plus">
          <Text>Invite members</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: ``,
  },

  noResults: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyNoResults() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="search" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>No results for “acme”</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Check the spelling or try another search term.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          <Text>Clear filters</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: ``,
  },

  firstRun: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyFirstRun() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="layout-dashboard" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>Build your first dashboard</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>
            Dashboards gather the charts you check every day in one place.
          </Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" icon="plus">
          <Text>Create dashboard</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: ``,
  },

  missingPermission: {
    tsx: `import { Text } from "nsh";
import { Icon } from "nsh-icon";
import { Lock } from "nsh-icon-lucide";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "nsh-ui";

export function EmptyMissingPermission() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={Lock} size={24} />
        </EmptyMedia>
        <EmptyTitle>
          <Text>You don't have access</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Ask an owner of this project to share it with you.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          <Text>Request access</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: ``,
  },

  offline: {
    tsx: `import { Text } from "nsh";
import { Icon } from "nsh-icon";
import { CloudOff } from "nsh-icon-lucide";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "nsh-ui";

export function EmptyOffline() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={CloudOff} size={24} />
        </EmptyMedia>
        <EmptyTitle>
          <Text>You're offline</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Reconnect to see the latest activity.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="ghost">
          <Text>Try again</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: ``,
  },

  bordered: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyBordered() {
  return (
    <Empty class="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="download" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>Drop files here</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Or choose them from your computer.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          <Text>Choose files</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: ``,
  },

  filled: {
    tsx: `import { Text } from "nsh";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyFilled() {
  return (
    <Empty class="border border-solid bg-muted/50">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="tag" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>No labels</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Labels group issues across projects.</Text>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}`,
    rust: ``,
  },

  inCard: {
    tsx: `import { Text } from "nsh";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyInCard() {
  return (
    <Card class="w-full sm:max-w-[420px]">
      <CardHeader>
        <CardTitle>
          <Text>Recent activity</Text>
        </CardTitle>
        <CardDescription>
          <Text>What happened in this workspace.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Empty class="p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="activity" />
            </EmptyMedia>
            <EmptyTitle>
              <Text>Nothing yet</Text>
            </EmptyTitle>
            <EmptyDescription>
              <Text>Activity shows up as your team works.</Text>
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </CardContent>
    </Card>
  );
}`,
    rust: ``,
  },

  plain: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyPlain() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="user" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>No assignees</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Assign someone to track who owns this.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          <Text>Assign</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: ``,
  },

  dense: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
  ThemeScope,
} from "nsh-ui";

function PanelEmpty() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="user" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>No assignees</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Assign someone to track who owns this.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          <Text>Assign</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function EmptyDense() {
  return (
    <ThemeScope
      tokens={{
        "empty-padding": "8px",
        "empty-gap": "16px",
        "empty-media-size": "32px",
        "empty-media-icon-size": "16px",
        "empty-title-font-size": "14px",
      }}
    >
      <PanelEmpty />
    </ThemeScope>
  );
}`,
    rust: ``,
  },
};
