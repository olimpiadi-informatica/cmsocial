"use client";

import { Trans, useLingui } from "@lingui/react/macro";
import { FirstNameField, Form, LastNameField, SubmitButton } from "@olinfo/react-components";

import { H2 } from "~/components/header";
import { LocationField } from "~/components/location-field";
import { getCities, getProvinces, getRegions, getSchools } from "~/lib/api/location";

import { updateSchool, updateUserProfile } from "./actions";

type Institute = {
  region: string;
  province: string;
  city: string;
  institute: string;
};

export default function Page() {
  const { t } = useLingui();

  const submitProfile = async (data: { firstName: string; lastName: string }) => {
    const err = await updateUserProfile(data.firstName, data.lastName);
    if (err) throw new Error(t(err));
    await new Promise(() => {});
  };

  const submitSchool = async (data: Institute) => {
    const err = await updateSchool(data.institute.trim());
    if (err) throw new Error(t(err));
    await new Promise(() => {});
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-sm mx-auto lg:max-w-xl">
      <Form onSubmit={submitProfile} className="lg:max-w-none lg:grid lg:grid-cols-2 lg:gap-x-4">
        <H2 className="lg:col-span-2">
          <Trans>Modifica profilo</Trans>
        </H2>
        <FirstNameField field="firstName" minLength={2} maxLength={50} pattern="^[\p{L}\s'\-]+$" />
        <LastNameField field="lastName" minLength={2} maxLength={50} pattern="^[\p{L}\s'\-]+$" />
        <SubmitButton className="lg:col-span-2 lg:justify-self-center">
          <Trans>Aggiorna dati</Trans>
        </SubmitButton>
      </Form>
      <div className="divider my-0" />
      <Form onSubmit={submitSchool} className="lg:max-w-none lg:grid lg:grid-cols-2 lg:gap-x-4">
        <H2 className="lg:col-span-2">
          <Trans>Modifica scuola</Trans>
        </H2>
        <LocationField
          label={t`Regione`}
          field="region"
          placeholder={t`Scegli la regione`}
          id="Italy"
          fetcher={getRegions}
        />
        {({ region }) => (
          <LocationField
            label={t`Provincia`}
            field="province"
            placeholder={t`Scegli la provincia`}
            id={region}
            fetcher={getProvinces}
          />
        )}
        {({ province }) => (
          <LocationField
            label={t`Comune`}
            field="city"
            placeholder={t`Scegli il comune`}
            id={province}
            fetcher={getCities}
          />
        )}
        {({ city }) => (
          <LocationField
            label={t`Istituto`}
            field="institute"
            placeholder={t`Scegli la scuola`}
            id={city}
            fetcher={getSchools}
          />
        )}
        <SubmitButton className="lg:col-span-2 lg:justify-self-center">
          <Trans>Aggiorna scuola</Trans>
        </SubmitButton>
      </Form>
    </div>
  );
}
