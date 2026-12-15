import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import * as i18nIsoCountries from 'i18n-iso-countries';
import { CountryCode, getCountries, getCountryCallingCode } from 'libphonenumber-js';

export interface CountryPhoneCode {
  countryCode: string;
  countryName: string;
  countryCallingCode: string;
}

@Injectable()
export class CountryCallingCodesService {
  constructor(private translateService: TranslateService) {}

  public getCountryCallingCodes(): CountryPhoneCode[] {
    const currentLang = this.translateService.currentLang ?? 'en';
    const traditionalNames = currentLang === 'zh-Hant' ? new Intl.DisplayNames(['zh-Hant'], { type: 'region' }) : undefined;
    const countryName = (code: CountryCode): string | undefined =>
      traditionalNames?.of(code.toString()) ?? i18nIsoCountries.getName(code.toString(), currentLang);
    const countryPhoneCodes = getCountries()
      .filter((code: CountryCode) => countryName(code))
      .map((code: CountryCode) => {
        return <CountryPhoneCode>{
          countryCode: code,
          countryName: countryName(code)!,
          countryCallingCode: getCountryCallingCode(code),
        };
      })
      .sort((a, b) => a.countryName.localeCompare(b.countryName));
    return countryPhoneCodes;
  }
}
