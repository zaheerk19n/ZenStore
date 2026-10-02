from abc import ABC, abstractmethod


class BaseExtractor(ABC):

    @abstractmethod
    def extract_text(self, content: bytes) -> str:
        """
        Extract readable text from raw document bytes.
        """
        pass