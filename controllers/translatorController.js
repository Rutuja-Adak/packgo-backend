
const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "mr", name: "Marathi" },
  { code: "gu", name: "Gujarati" },
  { code: "bn", name: "Bengali" },
  { code: "ta", name: "Tamil" },
  { code: "te", name: "Telugu" },
  { code: "kn", name: "Kannada" },
  { code: "ml", name: "Malayalam" },
  { code: "fr", name: "French" },
  { code: "es", name: "Spanish" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh", name: "Chinese" },
  { code: "ar", name: "Arabic" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },
];

export const getSupportedLanguages = (req, res) => {
  res.status(200).json({
    success: true,
    languages: SUPPORTED_LANGUAGES,
  });
};

export const translateText = async (req, res) => {
  try {
    const { text, sourceLanguage, targetLanguage } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter text to translate.",
      });
    }

    if (!sourceLanguage || !targetLanguage) {
      return res.status(400).json({
        success: false,
        message: "Please select both languages.",
      });
    }

    if (
      !SUPPORTED_LANGUAGES.some((language) => language.code === sourceLanguage) ||
      !SUPPORTED_LANGUAGES.some((language) => language.code === targetLanguage)
    ) {
      return res.status(400).json({
        success: false,
        message: "Unsupported language selected.",
      });
    }

    if (sourceLanguage === targetLanguage) {
      return res.status(200).json({
        success: true,
        translatedText: text.trim(),
      });
    }

    const response = await fetch(
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=" +
        encodeURIComponent(sourceLanguage) +
        "&tl=" +
        encodeURIComponent(targetLanguage) +
        "&dt=t&q=" +
        encodeURIComponent(text.trim())
    );

    if (!response.ok) {
      throw new Error("Translation service is unavailable.");
    }

    const data = await response.json();

    const translatedText = data[0]
      .map((item) => item[0])
      .filter(Boolean)
      .join("");

    return res.status(200).json({
      success: true,
      translatedText,
    });
  } catch (error) {
    console.error("Translation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to translate right now. Please try again.",
    });
  }
};
