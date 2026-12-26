from pathlib import Path
from shutil import copy2, rmtree

from setuptools import setup
from setuptools.command.build_py import build_py as BuildPy


class BuildFrameworkAssets(BuildPy):
    def run(self) -> None:
        super().run()
        # Copy what install-manifest.txt lists. The folder also holds this project's own records, and in a
        # maintainer's checkout any untracked work item, which must never reach a published package.
        source = Path(__file__).parent / "devspec"
        destination = Path(self.build_lib) / "devspec" / "_assets" / "devspec"
        rmtree(destination, ignore_errors=True)
        for line in (source / "install-manifest.txt").read_text(encoding="utf-8").splitlines():
            if line.strip() and not line.startswith("#"):
                for path in source.glob(line.strip()):
                    target = destination / path.relative_to(source)
                    target.parent.mkdir(parents=True, exist_ok=True)
                    copy2(path, target)


setup(cmdclass={"build_py": BuildFrameworkAssets})
