from html.parser import HTMLParser
from pathlib import Path
import unittest


PAGE = Path(__file__).resolve().parents[1] / "sito/non-profit/mentor-crm/moduli-di-mentor/mentor-automation"


class ModulePage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.source = (PAGE / "index.html").read_text(encoding="utf-8")
        self.tags = []
        self.feed(self.source)

    def handle_starttag(self, tag, attributes):
        self.tags.append((tag, dict(attributes)))


class MentorAutomationPage(unittest.TestCase):
    def test_feature_navigation_and_faq_follow_the_draft(self):
        page = ModulePage()
        sections = ["workflow", "multicanale", "aggiornamenti-crm", "schedulazione"]
        for section in sections:
            self.assertIn(("a", {"class": "module-tag", "href": "#" + section}), page.tags)
            self.assertTrue(any(tag == "article" and attrs.get("id") == section for tag, attrs in page.tags))
        self.assertIn("Fai crescere il tuo fundraising semplificando le attività ripetitive", page.source)
        self.assertIn('href="../../#query-builder"', page.source)
        self.assertEqual(sum(tag == "details" for tag, _ in page.tags), 4)

    def test_hero_has_a_poster_and_both_video_formats(self):
        page = ModulePage()
        video = next((attrs for tag, attrs in page.tags if tag == "video"), None)
        self.assertIsNotNone(video)
        for option in ("autoplay", "muted", "loop", "playsinline"):
            self.assertIn(option, video)
        self.assertTrue((PAGE / video["poster"].split("?")[0]).is_file())
        sources = {attrs["type"]: attrs["src"] for tag, attrs in page.tags if tag == "source"}
        self.assertEqual(set(sources), {"video/mp4", "video/webm"})
        for path in sources.values():
            self.assertTrue((PAGE / path.split("?")[0]).is_file())

    def test_feature_tabs_have_a_synchronised_scene_and_native_update_view(self):
        page = ModulePage()
        feature_ids = {
            attrs["href"][1:] for tag, attrs in page.tags
            if tag == "a" and attrs.get("class") == "module-tag" and attrs["href"].startswith("#")
        }
        views = {attrs["data-view"] for tag, attrs in page.tags if tag == "figure" and "data-view" in attrs}
        self.assertEqual(views, feature_ids)
        self.assertTrue(any(attrs.get("data-feature") == "workflow" for _, attrs in page.tags))
        images = [attrs for tag, attrs in page.tags if tag == "img" and attrs.get("class") == "automation-feature-base"]
        self.assertEqual(len(images), len(feature_ids))
        self.assertTrue(any("Aggiornamento dati" in attrs.get("alt", "") for attrs in images))
        for attrs in images:
            self.assertTrue((PAGE / attrs["src"].split("?")[0]).is_file())
