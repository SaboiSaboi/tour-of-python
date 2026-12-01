from checks import eq
from main import clean_name


def test_example():
    eq(clean_name("  aDA   lovelace "), "Ada Lovelace")


def test_already_clean():
    eq(clean_name("Grace Hopper"), "Grace Hopper")


def test_all_caps_and_tabs():
    eq(clean_name("ALAN\tTURING"), "Alan Turing")


def test_empty_and_blank():
    eq(clean_name(""), "")
    eq(clean_name("    "), "")


def test_one_word():
    eq(clean_name(" linus"), "Linus")
