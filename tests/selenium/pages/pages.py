"""
Selenium Page Object Model for TieUP India (BCI) Web Application.
"""
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

class BasePage:
    def __init__(self, driver, base_url="http://localhost:3000"):
        self.driver = driver
        self.base_url = base_url.rstrip("/")
        self.wait = WebDriverWait(driver, 10)

    def navigate_to(self, path=""):
        full_url = f"{self.base_url}{path}"
        self.driver.get(full_url)
        return self

    def find(self, locator):
        return self.wait.until(EC.presence_of_element_located(locator))

    def click(self, locator):
        el = self.wait.until(EC.element_to_be_clickable(locator))
        el.click()
        return el

    def type_text(self, locator, text):
        el = self.find(locator)
        el.clear()
        el.send_keys(text)
        return el

    def get_text(self, locator):
        return self.find(locator).text

    def get_title(self):
        return self.driver.title

class LandingPage(BasePage):
    NAVBAR = (By.CLASS_NAME, "navbar")
    HERO_TITLE = (By.TAG_NAME, "h1")
    AI_FAB = (By.CLASS_NAME, "ai-fab")
    FOOTER = (By.TAG_NAME, "footer")

    def open(self):
        return self.navigate_to("/")

    def open_ai_modal(self):
        self.click(self.AI_FAB)

class LoginPage(BasePage):
    EMAIL_INPUT = (By.CSS_SELECTOR, "input[type='email']")
    PASSWORD_INPUT = (By.CSS_SELECTOR, "input[type='password']")
    ROLE_SELECT = (By.TAG_NAME, "select")
    SUBMIT_BTN = (By.CSS_SELECTOR, "button[type='submit']")

    def open(self):
        return self.navigate_to("/login")

    def login(self, email, password, role="entrepreneur"):
        self.type_text(self.EMAIL_INPUT, email)
        self.type_text(self.PASSWORD_INPUT, password)
        self.click(self.SUBMIT_BTN)

class BusinessesPage(BasePage):
    SEARCH_INPUT = (By.CSS_SELECTOR, "input[type='text']")
    STARTUP_CARDS = (By.CLASS_NAME, "card")

    def open(self):
        return self.navigate_to("/businesses")

    def search(self, query):
        self.type_text(self.SEARCH_INPUT, query)

class DealRoomPage(BasePage):
    ESIGN_BUTTON = (By.XPATH, "//button[contains(text(), 'Sign')]")

    def open(self, deal_id="dr_001"):
        return self.navigate_to(f"/deal-room/{deal_id}")

class VerificationPage(BasePage):
    def open(self):
        return self.navigate_to("/verification")
