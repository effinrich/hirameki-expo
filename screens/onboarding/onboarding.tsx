import React, { useRef } from "react"
import { useRouter } from "expo-router"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Button } from "../../components/button/button"
import { useAppState } from "../../hooks/app-context"
import { ArrowRight } from "../../theme/icons"

import { PAGES } from "./consts"
import { useOnboardingPager } from "./hooks"
import { OnboardingDots } from "./partials/onboarding-dots"
import { OnboardingPage } from "./partials/onboarding-page"
import { OnboardingSignInActions } from "./partials/onboarding-sign-in-actions"

export default function OnboardingScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { completeOnboarding, signIn, canSignIn, appleSignInAvailable, signInWithApple } =
    useAppState()
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null)
  const pager = useOnboardingPager(scrollRef)

  const finish = (withSignIn: boolean) => {
    completeOnboarding()
    if (withSignIn) signIn()
    router.replace("/")
  }

  return (
    <View
      className="flex-1 bg-canvas"
      style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }}
    >
      <View className="flex-row justify-end px-4 min-h-control">
        {!pager.isLast ? (
          <Button
            label="Skip"
            variant="ghost"
            accessibilityHint="Skips the intro and opens Hira"
            onPress={() => finish(false)}
          />
        ) : null}
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={pager.onMomentumScrollEnd}
        className="flex-1"
      >
        {PAGES.map((page, i) => (
          <OnboardingPage
            key={page.id}
            icon={page.icon}
            title={page.title}
            body={page.body}
            width={pager.width}
            active={i === pager.index}
          />
        ))}
      </ScrollView>

      <View className="px-6 gap-3">
        <OnboardingDots count={PAGES.length} index={pager.index} />
        {pager.isLast ? (
          <OnboardingSignInActions
            canSignIn={canSignIn}
            appleSignInAvailable={appleSignInAvailable}
            onGuest={() => finish(false)}
            onGoogle={() => finish(true)}
            onApple={() => {
              completeOnboarding()
              signInWithApple()
              router.replace("/")
            }}
            onSignedIn={() => finish(false)}
          />
        ) : (
          <Button label="Next" icon={ArrowRight} size="lg" onPress={pager.next} />
        )}
      </View>
    </View>
  )
}
