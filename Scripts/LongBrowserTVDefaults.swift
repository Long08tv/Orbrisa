import Foundation

/// Shared initial settings for the Long Browser TV fork.
/// Copy these values into the matching Orbrisa configuration points;
/// this file is not automatically compiled until added to the Xcode target.
enum LongBrowserTVDefaults {
    static let appDisplayName = "Long Browser TV"

    static let homePage = URL(string: "https://yanhh3d.ee/")!

    static let initialTestEpisode = URL(
        string: "https://yanhh3d.ee/tu-tien/tien-nghich/tap-171.html"
    )!

    /// The user-selected stream label to test first on the episode page.
    static let preferredAudioLabel = "Thuyết minh 4k V1"

    /// This is a requested quality preference, not a guarantee that the
    /// website will return a 3840x2160 stream.
    static let preferredQualityLabel = "4K"
}
