// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- we could add more properties later
export class ExperienceManager {
  // use this class to collect data from experience who is calling the idp
  private static experienceClientId: string | null
  private static experienceHost: string | null

  public static setExperience(
    experienceClientId: string | null,
    experienceHost: string | null
  ): void {
    if (ExperienceManager.experienceClientId == null) {
      ExperienceManager.experienceClientId = experienceClientId
    }

    if (ExperienceManager.experienceHost == null) {
      ExperienceManager.experienceHost = experienceHost
    }
  }

  public static getExperienceClientId() {
    return ExperienceManager.experienceClientId
  }

  public static getExperienceHost() {
    return ExperienceManager.experienceHost
  }
}
