import "./global.css";

import { useFlow } from "@animesh9893/quoin-core/react";
import { Alert, Badge, Button, Card, RadioGroup, setTheme, Stepper, Switch, Text, TextField } from "@animesh9893/quoin-native";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { SafeAreaView, ScrollView, View } from "react-native";
// The very same definition the web onboarding flow uses.
import { onboardingInitial, onboardingSteps } from "../../registry/flows/onboarding-definition";

const themes = ["quarry", "moss", "mono", "plum"] as const;

export default function App() {
  const [theme, chooseTheme] = useState<string>("quarry");
  const [dark, setDark] = useState(false);
  const flow = useFlow({ steps: onboardingSteps, initialData: onboardingInitial, onComplete: async () => {} });
  const { data, errors, setData, stepId } = flow;

  const apply = (nextTheme: string, nextDark: boolean) => {
    chooseTheme(nextTheme);
    setDark(nextDark);
    setTheme(nextTheme, nextDark ? "dark" : "light");
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <StatusBar style={dark ? "light" : "dark"} />
      <ScrollView contentContainerClassName="gap-6 p-5" keyboardShouldPersistTaps="handled">
        <View className="flex-row flex-wrap gap-2">
          {themes.map((name) => (
            <Button key={name} size="sm" variant={name === theme ? "primary" : "outline"} onPress={() => apply(name, dark)}>
              {name}
            </Button>
          ))}
        </View>
        <Switch label="Dark mode" checked={dark} onCheckedChange={(next) => apply(theme, next)} />

        <Card>
          {flow.status === "complete" ? (
            <>
              <Badge tone="success">Done</Badge>
              <Text variant="title">{`${data.workspace} is ready`}</Text>
              <Button variant="outline" onPress={flow.reset}>
                Start again
              </Button>
            </>
          ) : (
            <>
              <Stepper steps={flow.steps} current={flow.index} />
              {flow.submitError && <Alert tone="destructive">{flow.submitError}</Alert>}
              {stepId === "workspace" && (
                <>
                  <TextField
                    label="Workspace name"
                    value={data.workspace}
                    error={errors.workspace}
                    onChangeText={(workspace) => setData({ workspace })}
                  />
                  <RadioGroup
                    label="Who is it for?"
                    value={data.use}
                    onValueChange={(use) => setData({ use })}
                    options={[
                      { value: "team", label: "My team" },
                      { value: "personal", label: "Just me" },
                    ]}
                  />
                </>
              )}
              {stepId === "invite" && (
                <TextField
                  label="Email addresses"
                  description="Separate with commas."
                  multiline
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={data.invites}
                  error={errors.invites}
                  onChangeText={(invites) => setData({ invites })}
                />
              )}
              {stepId === "template" && (
                <RadioGroup
                  label="Template"
                  value={data.template}
                  onValueChange={(template) => setData({ template })}
                  options={[
                    { value: "roadmap", label: "Product roadmap" },
                    { value: "crm", label: "Customer tracker" },
                    { value: "blank", label: "Blank" },
                  ]}
                />
              )}
              <Button loading={flow.status !== "idle"} onPress={flow.next}>
                {flow.isLast ? "Create workspace" : "Continue"}
              </Button>
              {!flow.isFirst && (
                <Button variant="ghost" onPress={flow.back}>
                  Back
                </Button>
              )}
            </>
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
