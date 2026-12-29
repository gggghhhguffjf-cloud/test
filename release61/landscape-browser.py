"""Browser test entry point for the landscape suite."""
import runpy
from pathlib import Path
runpy.run_path(str(Path(__file__).parent/'landscape/views.py'),run_name='__main__')
