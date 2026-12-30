import React, { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import type { ErrorBoundaryProps, NativeStackNavigationOptions } from 'expo-router';
import { Stack, useSegments } from 'expo-router';
import { getFocusedRouteNameFromRoute } from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DialogProvider } from '@/ui/feedback/DialogProvider';
import { LaunchScreen } from '@/ui/feedback/LaunchScreen';
import { TourTargetsProvider } from '@/ui/tour/TourTargetsProvider';
import { useStatusBarHeight } from '@/ui/layout/useStatusBarHeight';
import { useReviewRequest } from '@/features/play/hooks/useReviewRequest';
import { TourHost } from '@/features/tour/components/TourHost';
import { ScreensUnderTour } from '@/features/tour/components/ScreensUnderTour';
import { isRoundEntryAPage } from '@/features/round-entry/utils/roundEntryPage';
import { CrashScreen } from '@/components/CrashScreen';
import { FallbackScreen } from '@/components/FallbackScreen';
import type { ScreenWithDialogsProps } from '@/components/ScreenWithDialogs';
import { ScreenWithDialogs } from '@/components/ScreenWithDialogs';
import { useAppFonts } from '@/hooks/useAppFonts';
import { useAppStartup } from '@/hooks/useAppStartup';
import { localeStore, services, store, themePreference } from '@/composition';
import { ServicesProvider } from '@/components/ServicesProvider';
import { statusBarStyleOf } from '@/components/statusBarStyle';
import { useServices } from '@/hooks/useServices';
import { StoreProvider } from '@/store/StoreProvider';
import { useIsReady } from '@/store/selectors';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { I18nProvider, useI18n } from '@/i18n';

void SplashScreen.preventAutoHideAsync();

/** A render error anywhere shows a way out instead of a blank screen, and lands in the error log. */
export function ErrorBoundary(props: ErrorBoundaryProps): React.JSX.Element {
  // A crash before the first screen leaves the root layout no chance to hide it.
  useEffect(() => SplashScreen.hide(), []);

  return (
    <ServicesProvider services={services}>
      <I18nProvider store={localeStore}>
        <CrashScreen {...props} />
      </I18nProvider>
    </ServicesProvider>
  );
}

/** The routes shown as sheets, with the heights an iOS sheet stops at (share of the screen). */
const SHEETS: readonly (readonly [route: string, detents: readonly number[]])[] = [
  ['games/choose', [0.82, 1]],
  ['games/guide', [0.9, 1]],
  ['game/[id]/tarot', [0.95, 1]],
  ['game/[id]/belote', [0.95, 1]],
  ['game/[id]/mille-bornes', [0.95, 1]],
  ['game/[id]/uno', [0.95, 1]],
  ['game/[id]/skyjo', [0.95, 1]],
  ['game/[id]/hearts', [0.95, 1]],
  ['game/[id]/manille', [0.95, 1]],
  ['game/[id]/yams', [0.95, 1]],
  ['game/[id]/wins', [0.95, 1]],
  ['game/[id]/finish-order', [0.95, 1]],
  ['game/[id]/molkky', [0.95, 1]],
  ['game/[id]/darts', [0.95, 1]],
  ['game/[id]/babyfoot', [0.95, 1]],
  ['game/[id]/ping-pong', [0.95, 1]],
  ['game/[id]/mene', [0.95, 1]],
  ['game/[id]/per-point', [0.95, 1]],
  ['game/[id]/final', [0.95, 1]],
  ['game/[id]/order', [0.6, 1]],
  ['game/[id]/rules', [0.95, 1]],
  ['game/[id]/who-starts', [0.95, 1]],
  ['players/edit', [0.75, 1]],
];

/** The root layout: the store, services and locale providers around `StartupGate`, which shows the stack once the data and the fonts are ready. */
export default function RootLayout(): React.JSX.Element {
  return (
    <StoreProvider store={store}>
      <ServicesProvider services={services}>
        <I18nProvider store={localeStore}>
          <StartupGate />
        </I18nProvider>
      </ServicesProvider>
    </StoreProvider>
  );
}

function StartupGate(): React.JSX.Element | null {
  const { tr, locale } = useI18n();
  const isFontLoadSettled = useAppFonts();
  const isStoreReady = useIsReady();
  const startup = useAppStartup();

  const hasFailed = startup.failure !== null;
  const isDone = isFontLoadSettled && (isStoreReady || hasFailed);

  // The launch screen hides it once its first frame shows; the fallback screen has no such frame to wait for.
  useEffect(() => {
    if (isDone && hasFailed) SplashScreen.hide();
  }, [isDone, hasFailed]);

  if (!isDone) return null;

  if (hasFailed) {
    const body = startup.failure === 'newerData' ? tr.errors.dbNewerVersion : tr.errors.dbFailed;
    return <FallbackScreen body={body} retryLabel={tr.errorLog.retry} onRetry={startup.retry} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider preference={themePreference} locale={locale}>
          <DialogProvider>
            <TourTargetsProvider>
              <RootStack />
            </TourTargetsProvider>
          </DialogProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function RootStack(): React.JSX.Element {
  const th = useTheme();
  const { errors } = useServices();
  // Route pattern (e.g. /game/[id]/round), not the real path: entries from one screen share it.
  const routePattern = '/' + useSegments().join('/');
  useEffect(() => {
    errors.setScreen(routePattern);
  }, [errors, routePattern]);
  useReviewRequest();
  const statusBarPt = useStatusBarHeight();
  const [isLaunched, setIsLaunched] = useState(false);
  // Stable: the launch screen would call it again once gone.
  const handleLaunched = useCallback(() => setIsLaunched(true), []);
  return (
    <>
      <ScreensUnderTour>
        <Stack
          screenOptions={({ route }) => ({
            headerShown: false,
            contentStyle: { backgroundColor: th.colors.bg },
            statusBarStyle: statusBarStyleOf(shownScreenOf(route), { isLaunched, isDarkTheme: th.dark }),
          })}
          screenLayout={layOutWithDialogs}
        >
          <Stack.Screen name="(tabs)" />
          {SHEETS.map(([name, detents]) => (
            <Stack.Screen key={name} name={name} options={sheetOptions(th, detents)} />
          ))}
          <Stack.Screen name="game/[id]/round" options={roundEntryOptions(th, statusBarPt)} />
          <Stack.Screen name="settings" />
          <Stack.Screen name="language" />
          <Stack.Screen name="how-it-works" />
          <Stack.Screen name="privacy" />
          <Stack.Screen name="licences" />
          <Stack.Screen name="message" />
          <Stack.Screen name="game/[id]/end" options={{ gestureEnabled: false }} />
        </Stack>
      </ScreensUnderTour>
      {/* One layer for every screen, above the sheets too: Android shows them as modal screens of this same window (decision 0029). */}
      <TourHost isLaunched={isLaunched} />
      <LaunchScreen onGone={handleLaunched} onFailure={errors.record} />
    </>
  );
}

/** The name of the screen a route of the stack shows: the chosen tab's, for the tabs. */
function shownScreenOf(route: Readonly<{ name: string }>): string {
  return getFocusedRouteNameFromRoute(route) ?? route.name;
}

/** The stack calls it as a function, not as a component: `ScreenWithDialogs` holds the hook. */
function layOutWithDialogs({ children }: Readonly<ScreenWithDialogsProps>): React.JSX.Element {
  return <ScreenWithDialogs>{children}</ScreenWithDialogs>;
}

/** A sheet's presentation: Android form sheets render blank or freeze with our flex layouts, so a full-screen modal there. */
function sheetOptions(th: Theme, detents: readonly number[]): NativeStackNavigationOptions {
  if (Platform.OS === 'android') return androidSheetOptions(th);
  return {
    presentation: 'formSheet',
    sheetGrabberVisible: false,
    sheetCornerRadius: th.radius.sheet,
    sheetAllowedDetents: [...detents],
    contentStyle: { backgroundColor: th.colors.surface },
  };
}

/**
 * The free round entry's presentation. A page on iOS, its dark header pushed below the status bar: as a form sheet, the guided tour's
 * button left it closed and the app frozen on a tester's iPhone (decision 0029).
 */
function roundEntryOptions(th: Theme, statusBarPt: number): NativeStackNavigationOptions {
  if (!isRoundEntryAPage()) return androidSheetOptions(th);
  return { presentation: 'card', contentStyle: { backgroundColor: th.colors.hero, paddingTop: statusBarPt } };
}

function androidSheetOptions(th: Theme): NativeStackNavigationOptions {
  return { presentation: 'modal', contentStyle: { backgroundColor: th.colors.surface } };
}
