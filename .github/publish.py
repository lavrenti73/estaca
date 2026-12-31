"""Uploads index.html to the game's folder on the website, and touches nothing else there.

The FTP account may open the game's folder itself or a folder above it. The upload only
goes where the file index.html already is this game, so no other page can be replaced.
"""
import ftplib, io, os, re, ssl, sys
from uuid import uuid4

GAME = "index.html"
FOLDERS = ["/laurentuhres/estaca", "/estaca", "/"]
MARKS = [b"<title>Estaca</title>", b'<meta name="version" content="']


def version_of(page):
    """The version number of a page, or None if the page is not this game."""
    if not all(mark in page for mark in MARKS):
        return None
    found = re.search(rb'<meta name="version" content="(\d+)">', page)
    return int(found[1]) if found else None


def read(ftp, name):
    page = io.BytesIO()
    ftp.retrbinary("RETR " + name, page.write)
    return page.getvalue()


def find_game(ftp):
    """Goes to the folder that holds the game, and returns it with the version there."""
    for folder in FOLDERS:
        try:
            ftp.cwd(folder)
            version = version_of(read(ftp, GAME))
        except ftplib.error_perm:
            continue
        if version:
            return folder, version
    raise SystemExit("No folder with the game found. Nothing was uploaded.")


def replace(ftp, page):
    """Uploads under a temporary name, checks it, then puts it in place in one move."""
    temporary = ".upload-" + uuid4().hex
    try:
        ftp.storbinary("STOR " + temporary, io.BytesIO(page), 65536)
        if read(ftp, temporary) != page:
            raise SystemExit("The upload arrived damaged. The old version stays.")
        ftp.rename(temporary, GAME)
    except BaseException:
        try:
            ftp.delete(temporary)
        except (ftplib.Error, OSError, EOFError):
            pass
        raise


def main():
    with open(GAME, "rb") as file:
        page = file.read()
    new = version_of(page)
    if not new or not page.rstrip().endswith(b"</html>"):
        sys.exit("index.html is not a complete game. Nothing was uploaded.")
    missing = [name for name in ("FTP_SERVER", "FTP_USERNAME", "FTP_PASSWORD") if not os.environ.get(name)]
    if missing:
        sys.exit("Missing secrets in the settings of this repository: " + ", ".join(missing))
    with ftplib.FTP_TLS(context=ssl.create_default_context(), timeout=60) as ftp:
        ftp.connect(os.environ["FTP_SERVER"], int(os.environ.get("FTP_PORT") or 21))
        ftp.login(os.environ["FTP_USERNAME"], os.environ["FTP_PASSWORD"])
        ftp.prot_p()
        folder, old = find_game(ftp)
        replace(ftp, page)
        print(f"Version {new} is in {folder}, where version {old} was.")


if __name__ == "__main__":
    main()
