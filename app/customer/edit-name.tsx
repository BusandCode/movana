import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { customersApi } from "@/customer/api/endpoints/customers.api";
import { errorMessage } from "@/api/errors";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { ErrorBanner } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { useAuthStore } from "@/store/authStore";
import { check } from "@/utils/validators";
import { nameSchema } from "@/customer/utils/validators";

export default function EditNameScreen() {
  const { customer, setCustomer } = useAuthStore();
  const [name, setName] = useState(customer?.name ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    const { values, problem } = check(nameSchema, { name });
    if (!values) return setError(problem);
    setIsSaving(true);
    setError(null);
    try {
      setCustomer(await customersApi.updateName(values.name));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (saveError) {
      setError(errorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen hasTitleBar footer={<Button label="Save" onPress={save} isLoading={isSaving} />}>
      <Field
        label="Full Name"
        value={name}
        onChangeText={setName}
        autoComplete="name"
        maxLength={80}
        onSubmitEditing={save}
      />
      <ErrorBanner message={error} />
    </Screen>
  );
}
