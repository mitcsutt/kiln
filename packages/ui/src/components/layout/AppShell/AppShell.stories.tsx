import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  AppShell,
  ArrowRightIcon,
  BottomNav,
  CircleCheckIcon,
  Container,
  Heading,
  Inline,
  NavLinks,
  SearchIcon,
  Section,
  Stack,
  SystemIcon,
  Text,
} from '@mitcsutt/kiln-ui'
import { expect, waitFor } from 'storybook/test'
import { Split } from '#components/layout/Split'
import { Grid } from '#components/layout/Grid'
import { Divider } from '#components/layout/Divider'
import { Button } from '#components/actions/Button'
import { createIcon } from '#icons'
import { must } from '#test/must'
import {
  Bar,
  Body,
  Figure,
  Label,
  NavLink,
  Title,
  Wordmark,
} from '#components/layout/_story/StoryKit'

const meta = {
  title: 'UI/Layout/AppShell',
  component: AppShell,
  parameters: { layout: 'fullscreen' },
  args: { skipLinkLabel: 'Skip to content' },
} satisfies Meta<typeof AppShell>

export default meta
type Story = StoryObj<typeof meta>

/** The bare frame: header, main and footer. Try `navBreakpoint` and `skipLinkLabel`. */
export const Playground: Story = {
  render: (args) => (
    <AppShell {...args}>
      <AppShell.Header>
        <Container width="wide">
          <Wordmark>Field notes</Wordmark>
        </Container>
      </AppShell.Header>
      <AppShell.Main>
        <Section space={0}>
          <Container width="wide">
            <Stack gap={3}>
              <Title level={1} size="xl">
                This week
              </Title>
              <Body tone="muted">Three walks logged, 14.2 km in total.</Body>
            </Stack>
          </Container>
        </Section>
      </AppShell.Main>
      <AppShell.Footer>
        <Container width="wide">
          <Body size="sm" tone="subtle">
            Synced 2 minutes ago
          </Body>
        </Container>
      </AppShell.Footer>
    </AppShell>
  ),
}

const projects = [
  { name: 'Atlas redesign', owner: 'Priya Nair', open: 32, change: '+4' },
  { name: 'Billing migration', owner: 'Tomás Ortega', open: 30, change: '+2' },
  { name: 'Mobile app', owner: 'Hana Kobayashi', open: 29, change: '0' },
  { name: 'Help centre', owner: 'Sam Okafor', open: 27, change: '+6', you: true },
  { name: 'Search revamp', owner: 'Elena Petrova', open: 24, change: '−1' },
  { name: 'Onboarding emails', owner: 'Priya Nair', open: 22, change: '+3' },
  { name: 'Status page', owner: 'Tomás Ortega', open: 19, change: '0' },
  { name: 'Audit log', owner: 'Hana Kobayashi', open: 15, change: '+1' },
]

const trackerNav = ['Projects', 'Releases', 'Tasks', 'People']

/**
 * A header-and-bottom-bar frame: sticky header with the section links on wide screens,
 * a bottom bar with the same links on phones. No sidebar, so the hand-over happens at
 * `navBreakpoint="md"` — the header links use `hideBelow="md"` to match.
 */
export const HeaderAndBottomBar: Story = {
  args: { navBreakpoint: 'md' },
  // The bottom bar is fixed to the viewport: a frame of its own keeps it to this story.
  parameters: { docs: { story: { inline: false, height: '480px' } } },
  render: (args) => (
    <AppShell {...args}>
      <AppShell.Header>
        <Container width="wide">
          <Inline justify="between" gap={5}>
            <Wordmark>Tracker</Wordmark>
            <Inline as="nav" aria-label="Sections" gap={5} hideBelow="md">
              {trackerNav.map((n, i) => (
                <NavLink key={n} current={i === 0}>
                  {n}
                </NavLink>
              ))}
            </Inline>
          </Inline>
        </Container>
      </AppShell.Header>
      <AppShell.Main>
        <Section space={0}>
          <Container width="wide">
            <Split ratio="1/3" collapseBelow="lg" gap={{ base: 5, lg: 8 }}>
              <Stack gap={3}>
                <Title level={1} size="xl">
                  Projects
                </Title>
                <Body tone="muted">Sorted by open tasks. Counts update when a task closes.</Body>
              </Stack>
              <Stack as="ol" gap={4} dividers>
                {projects.map((row, i) => (
                  <li key={row.name}>
                    <Inline justify="between" gap={4} wrap={false}>
                      <Inline gap={4} wrap={false}>
                        <Figure size="sm" tone="muted">
                          {i + 1}
                        </Figure>
                        <Stack gap={0}>
                          <Title level={2} size="md">
                            {row.name}
                            {row.you ? ' (your project)' : ''}
                          </Title>
                          <Body size="sm" tone="subtle">
                            {row.owner}
                          </Body>
                        </Stack>
                      </Inline>
                      <Inline gap={4} wrap={false} align="baseline">
                        <Figure size="sm" tone="muted">
                          {row.change}
                        </Figure>
                        <Figure size="lg" tone={i === 0 ? 'accent' : 'default'}>
                          {row.open}
                        </Figure>
                      </Inline>
                    </Inline>
                  </li>
                ))}
              </Stack>
            </Split>
          </Container>
        </Section>
      </AppShell.Main>
      <AppShell.Footer>
        <Container width="wide">Task counts refresh every five minutes.</Container>
      </AppShell.Footer>
      <AppShell.BottomBar>
        <Container>
          <Inline as="nav" aria-label="Sections" justify="between" gap={3}>
            {trackerNav.map((n, i) => (
              <NavLink key={n} current={i === 0}>
                {n}
              </NavLink>
            ))}
          </Inline>
        </Container>
      </AppShell.BottomBar>
    </AppShell>
  ),
}

const clients = [
  { name: 'Harbour Labs', invoiced: 12400, target: 12400 },
  { name: 'Atlas Freight', invoiced: 8615.5, target: 10000 },
  { name: 'Quarry Lane Bakery', invoiced: 2430, target: 2000 },
  { name: 'Northside Clinic', invoiced: 6142.3, target: 9000 },
  { name: 'Millpond Print Works', invoiced: 3860, target: 5200 },
  { name: 'Eastgate Council', invoiced: 1949, target: 4500 },
]
const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

/* Story-only glyphs on the library's 20px grid. */
const OverviewIcon = createIcon(
  'OverviewIcon',
  <path d="M3.5 16.5h13M5.5 13.5v-4M10 13.5v-8M14.5 13.5v-6" />,
)
const ListIcon = createIcon(
  'ListIcon',
  <path d="M7.5 5.5h9M7.5 10h9M7.5 14.5h9M3.5 5.5h1M3.5 10h1M3.5 14.5h1" />,
)
const BillIcon = createIcon(
  'BillIcon',
  <path d="M5.5 3.5h9v13l-2.25-1.5L10 16.5l-2.25-1.5-2.25 1.5zM8 7.5h4M8 10.5h4" />,
)

/**
 * A dashboard frame: a sidebar from `lg` up, a bottom tab bar below it, the month's total
 * as the hero. `navBreakpoint` defaults to `lg`, so the sidebar and the bottom bar swap at
 * the same width; the `BottomNav` inside says `hideAbove="lg"` to match.
 */
export const DashboardWithSidebar: Story = {
  parameters: { docs: { story: { inline: false, height: '480px' } } },
  render: (args) => (
    <AppShell {...args}>
      <AppShell.Header>
        <Container width="full">
          <Inline justify="between" gap={4}>
            <Wordmark>Invoicing</Wordmark>
            <Button size="sm">New invoice</Button>
          </Inline>
        </Container>
      </AppShell.Header>
      <AppShell.Sidebar aria-label="Invoicing sections">
        <Stack as="nav" gap={3} align="start">
          <NavLink current>Overview</NavLink>
          <NavLink>Invoices</NavLink>
          <NavLink>Clients</NavLink>
          <NavLink>Payments</NavLink>
          <Divider decorative spacing={2} />
          <NavLink>Settings</NavLink>
        </Stack>
      </AppShell.Sidebar>
      <AppShell.Main>
        <Section space={0}>
          <Container width="full">
            <Stack gap={7}>
              <Stack gap={3}>
                <Label>Invoiced in October</Label>
                <Figure size="xl">$35,396.80</Figure>
                <Body tone="muted">
                  $28,940.00 paid, $6,456.80 due. Quarry Lane Bakery is $430.00 over its estimate.
                </Body>
              </Stack>
              <Grid minItemWidth="xs" gap={5} rowGap={6}>
                {clients.map((c) => (
                  <Stack key={c.name} gap={2}>
                    <Inline justify="between" gap={2} wrap={false}>
                      <Body size="sm">{c.name}</Body>
                      <Figure size="sm" tone={c.invoiced > c.target ? 'critical' : 'default'}>
                        {usd(c.invoiced)}
                      </Figure>
                    </Inline>
                    <Bar
                      value={c.invoiced}
                      max={c.target}
                      tone={c.invoiced > c.target ? 'critical' : 'accent'}
                    />
                  </Stack>
                ))}
              </Grid>
            </Stack>
          </Container>
        </Section>
      </AppShell.Main>
      <AppShell.Footer>
        <Container width="full">Figures in USD · Last synced 9:42 am</Container>
      </AppShell.Footer>
      <AppShell.BottomBar>
        <BottomNav label="Invoicing sections" position="static" hideAbove="lg">
          <BottomNav.Item href="#overview" icon={<OverviewIcon />} label="Overview" active />
          <BottomNav.Item href="#invoices" icon={<ListIcon />} label="Invoices" />
          <BottomNav.Item href="#payments" icon={<BillIcon />} label="Payments" badge={2} />
          <BottomNav.Item href="#search" icon={<SearchIcon />} label="Search" />
        </BottomNav>
      </AppShell.BottomBar>
    </AppShell>
  ),
}

/** A site frame: a quiet header, content-width sections, a footer. No sidebar, no bottom bar. */
export const Site: Story = {
  render: (args) => (
    <AppShell {...args}>
      <AppShell.Header>
        <Container>
          <Inline justify="between" gap={5}>
            <Wordmark>Brightline Labs</Wordmark>
            <Inline as="nav" aria-label="Primary" gap={5}>
              <NavLink current>Product</NavLink>
              <NavLink>Pricing</NavLink>
              <NavLink>Changelog</NavLink>
            </Inline>
          </Inline>
        </Container>
      </AppShell.Header>
      <AppShell.Main>
        <Section space={0}>
          <Container>
            <Stack gap={5}>
              <Title level={1} size="display">
                Invoicing for small teams
              </Title>
              <Body size="lg" tone="muted">
                Send invoices, chase late payments and see what each client owes, in one place. Free
                for your first three clients.
              </Body>
            </Stack>
          </Container>
        </Section>
      </AppShell.Main>
      <AppShell.Footer>
        <Container>
          <Inline justify="between" gap={4}>
            <span>© 2026 Brightline Labs</span>
            <span>Set in the house typeface</span>
          </Inline>
        </Container>
      </AppShell.Footer>
    </AppShell>
  ),
}

const SECTIONS = ['Departures', 'Routes', 'Tickets', 'Account']
const ICONS = [
  <ArrowRightIcon key="d" />,
  <SearchIcon key="r" />,
  <CircleCheckIcon key="t" />,
  <SystemIcon key="a" />,
]

/**
 * The window above scrolls; narrow it below `md` and the header links give way to the bottom bar.
 */
export const Usage: Story = {
  tags: ['docs'],
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '480px' } } },
  render: function Usage() {
    return (
      <AppShell navBreakpoint="md">
        <AppShell.Header>
          <Container width="full">
            <Inline justify="between">
              <Text weight="strong">Bayline</Text>
              <NavLinks label="Main" size="sm" hideBelow="md">
                {SECTIONS.map((section, index) => (
                  <NavLinks.Item
                    key={section}
                    href={`#${section.toLowerCase()}`}
                    active={index === 0}
                  >
                    {section}
                  </NavLinks.Item>
                ))}
              </NavLinks>
            </Inline>
          </Container>
        </AppShell.Header>
        <AppShell.Main>
          <Container width="text">
            <Stack gap={4}>
              <Heading level={2} size="2xl">
                Departures from Harbour Square
              </Heading>
              {Array.from({ length: 12 }, (_, index) => (
                <Text key={index}>
                  {String(7 + Math.floor(index / 2)).padStart(2, '0')}:{index % 2 ? '40' : '10'}{' '}
                  Coastal line to Kelso Bay
                </Text>
              ))}
            </Stack>
          </Container>
        </AppShell.Main>
        <AppShell.BottomBar>
          <BottomNav position="static" hideAbove="md" label="Main">
            {SECTIONS.map((section, index) => (
              <BottomNav.Item
                key={section}
                href={`#${section.toLowerCase()}`}
                icon={ICONS[index]}
                label={section}
                active={index === 0}
              />
            ))}
          </BottomNav>
        </AppShell.BottomBar>
      </AppShell>
    )
  },
}

/**
 * `flush` drops Main's padding, so full-bleed `Section` bands meet the header and the footer
 * edge to edge, and each band sets its own spacing.
 */
export const FlushMain: Story = {
  tags: ['docs'],
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '480px' } } },
  render: () => (
    <AppShell>
      <AppShell.Header>
        <Container>
          <Text weight="strong">Bayline</Text>
        </Container>
      </AppShell.Header>
      <AppShell.Main flush>
        <Section space={{ base: 7, md: 9 }} surface="sunken" divider="bottom">
          <Container>
            <Stack gap={3}>
              <Heading level={1} size="3xl">
                Winter timetable
              </Heading>
              <Text tone="muted">From 3 November, the first boat leaves Kelso Bay at 07:35.</Text>
            </Stack>
          </Container>
        </Section>
        <Section space={{ base: 6, md: 8 }}>
          <Container>
            <Stack gap={2}>
              <Text>07:35 Kelso Bay to Harbour Square</Text>
              <Text>08:10 Harbour Square to North Point</Text>
              <Text>08:40 North Point to Kelso Bay</Text>
            </Stack>
          </Container>
        </Section>
      </AppShell.Main>
      <AppShell.Footer>
        <Container>
          <Text size="sm">Bayline ferries</Text>
        </Container>
      </AppShell.Footer>
    </AppShell>
  ),
  play: async ({ canvas }) => {
    const main = canvas.getByRole('main')
    await expect(getComputedStyle(main).paddingBlockStart).toBe('0px')
    await expect(getComputedStyle(main).paddingBlockEnd).toBe('0px')
  },
}

const sailings = Array.from(
  { length: 24 },
  (_, i) => `Sailing ${String(i + 1)}: Kelso Bay to North Point, calling at Harbour Square`,
)

/**
 * A header taller than the token's height (a title row and a notice row). An in-page jump lands
 * just below it, because the shell pads the document scroller by the header's measured height.
 */
export const AnchorBelowStickyHeader: Story = {
  render: (args) => (
    <AppShell {...args}>
      <AppShell.Header>
        <Container width="full">
          <Stack gap={2}>
            <Inline justify="between" gap={4}>
              <Wordmark>Harbour Lines</Wordmark>
              <a href="#timetable">Timetable</a>
            </Inline>
            <Text size="sm" tone="muted">
              Winter timetable from 3 November: the 07:40 from Kelso Bay leaves at 07:35.
            </Text>
          </Stack>
        </Container>
      </AppShell.Header>
      <AppShell.Main>
        <Container width="full">
          <Stack gap={6}>
            <Text>Routes, fares and the harbour map come first on this page.</Text>
            {sailings.map((sailing) => (
              <Text key={sailing}>{sailing}</Text>
            ))}
            <Heading level={2} id="timetable">
              Timetable
            </Heading>
            <Text>The first boat leaves Kelso Bay at 07:35.</Text>
            {sailings.map((sailing) => (
              <Text key={sailing}>{sailing}</Text>
            ))}
          </Stack>
        </Container>
      </AppShell.Main>
    </AppShell>
  ),
  play: async ({ canvas }) => {
    const header = canvas.getByRole('banner')
    const target = canvas.getByRole('heading', { name: 'Timetable' })
    target.scrollIntoView({ block: 'start' })
    await waitFor(() =>
      expect(target.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        header.getBoundingClientRect().bottom - 1,
      ),
    )
    window.scrollTo(0, 0)
  },
}

const crossings = Array.from(
  { length: 30 },
  (_, i) =>
    `${String(6 + Math.floor(i / 3)).padStart(2, '0')}:${['05', '25', '45'][i % 3] ?? '05'} Harbour Square to Kelso Bay`,
)

/**
 * A long page with a `BottomNav` in the bottom bar, on a phone. The bar is fixed to the bottom of
 * the viewport, so it doesn't move as the page scrolls or bounces past either end, and the shell
 * leaves room for it, so the footer still ends above it. The nav pads for the home indicator on
 * its own surface, and the bar adds no second inset.
 */
export const BottomBarStaysPinned: Story = {
  args: { navBreakpoint: 'md' },
  parameters: { docs: { story: { inline: false, height: '480px' } } },
  // A phone's width, where the bar shows, in the browser tests as in the toolbar.
  globals: { viewport: { value: 'mobile2' } },
  render: (args) => (
    <AppShell {...args}>
      <AppShell.Header>
        <Container width="full">
          <Wordmark>Bayline</Wordmark>
        </Container>
      </AppShell.Header>
      <AppShell.Main>
        <Container width="text">
          <Stack gap={4}>
            <Title level={1} size="xl">
              Crossings today
            </Title>
            {crossings.map((crossing) => (
              <Text key={crossing}>{crossing}</Text>
            ))}
          </Stack>
        </Container>
      </AppShell.Main>
      <AppShell.Footer>
        <Container width="full">Last boat back leaves Kelso Bay at 23:10.</Container>
      </AppShell.Footer>
      <AppShell.BottomBar>
        <BottomNav position="static" hideAbove="md" label="Main">
          {SECTIONS.map((section, index) => (
            <BottomNav.Item
              key={section}
              href={`#${section.toLowerCase()}`}
              icon={ICONS[index]}
              label={section}
              active={index === 0}
            />
          ))}
        </BottomNav>
      </AppShell.BottomBar>
    </AppShell>
  ),
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Main' })
    const bar = must(nav.parentElement, 'the bottom bar')
    const footer = canvas.getByRole('contentinfo')
    await expect(getComputedStyle(bar).position).toBe('fixed')
    await expect(getComputedStyle(bar).paddingBlockEnd).toBe('0px')
    const pinned = () =>
      expect(Math.abs(bar.getBoundingClientRect().bottom - window.innerHeight)).toBeLessThan(1)
    await pinned()
    window.scrollTo(0, document.documentElement.scrollHeight)
    await waitFor(() => expect(window.scrollY).toBeGreaterThan(0))
    await pinned()
    // The shell pads its end by the bar's height, so the footer scrolls clear of it.
    await waitFor(() =>
      expect(footer.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        bar.getBoundingClientRect().top + 1,
      ),
    )
    window.scrollTo(0, 0)
  },
}
