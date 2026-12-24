"""Run with: uv run --script verify.py"""
# /// script
# requires-python = ">=3.10"
# dependencies = ["rdflib==7.2.1", "pyshacl==0.31.0"]
# ///

from pathlib import Path

from pyshacl import validate
from rdflib import Graph, Literal, Namespace
from rdflib.namespace import PROV, RDF, RDFS, SH

directory = Path(__file__).resolve().parent
station = Namespace("https://station.example/id/")
asserted = Graph().parse(directory / "station.ttl")
shape = Graph().parse(directory / "release-shape.ttl")
components = (directory / "components.rq").read_text()
evidence = (directory / "test-evidence.rq").read_text()


def add_superclass_types(graph):
    """Only type propagation over explicitly supplied subclass edges."""
    while True:
        additional = {
            (subject, RDF.type, ancestor)
            for subject, direct_type in graph.subject_objects(RDF.type)
            for ancestor in graph.objects(direct_type, RDFS.subClassOf)
        }.difference(graph)
        if not additional:
            return graph
        for statement in additional:
            graph.add(statement)


def check_shapes(graph):
    conforms, report, _ = validate(graph, shacl_graph=shape, inference="none")
    return conforms, {
        (report.value(result, SH.focusNode),
         report.value(result, SH.resultPath),
         report.value(result, SH.sourceConstraintComponent))
        for result in report.subjects(RDF.type, SH.ValidationResult)
    }


assert list(asserted.query(components)) == []
assert [(run, str(flow), report) for run, flow, report in asserted.query(evidence)] == [
    (station.Test17, "0.43", station.Report17)
]
assert asserted.value(station.Test17Clogged, station.flowLitresPerSecond) == asserted.value(
    station.Test17, station.flowLitresPerSecond
)
assert (station.Pump17, station.hasTest, station.Test17Clogged) in asserted
wrong_condition = Graph() + asserted
wrong_condition.set((station.Test17, station.condition, station.CloggedFilter12V))
assert list(wrong_condition.query(evidence)) == []
missing_condition = Graph() + asserted
missing_condition.remove((station.Test17, station.condition, None))
assert list(missing_condition.query(evidence)) == []
assert [tuple(row) for row in add_superclass_types(Graph() + asserted).query(components)] == [
    (station.Pump17,)
]
broken_chain = Graph() + asserted
broken_chain.remove((station.Pump, RDFS.subClassOf, station.Component))
assert list(add_superclass_types(broken_chain).query(components)) == []
assert (station.Pump17, RDF.type, station.Pump) in broken_chain

missing = (station.Pump17, station.serialNumber, SH.MinCountConstraintComponent)
wrong_type = (station.Pump17, station.serialNumber, SH.DatatypeConstraintComponent)
assert check_shapes(asserted) == (False, {missing})
assert check_shapes(broken_chain) == (False, {missing})

wrong_serial = Graph() + asserted
wrong_serial.add((station.Pump17, station.serialNumber, Literal(17)))
assert check_shapes(wrong_serial) == (False, {wrong_type})
assert check_shapes(Graph() + asserted + Graph().parse(directory / "serial-repair.ttl")) == (True, set())

generated_by = PROV.wasGeneratedBy
assert asserted.value(station.Measurement17, generated_by) == station.Test17
assert asserted.value(station.Measurement17, PROV.value) == asserted.value(station.Test17, station.flowLitresPerSecond)
assert asserted.value(station.Report17, generated_by) == station.Correction17
assert asserted.value(station.Report17, PROV.wasRevisionOf) == station["Report17-v1"]
assert asserted.value(station.Test17, station.onDate) < asserted.value(station.Correction17, station.onDate)

no_report = Graph() + asserted
no_report.remove((station.Test17, station.hasReport, station.Report17))
assert [(run, str(flow), report) for run, flow, report in no_report.query(evidence)] == [
    (station.Test17, "0.43", None)
]
print("Asserted components 0. Derived components 1. Broken chain 0.")
print("Test17 made the measurement. Correction17 made Report17, a revision of Report17-v1.")
print("Serial violations: missing 1, integer 1, repaired 0.")
print("Test17, 0.43 L/s, Report17. With no report link: Test17, 0.43 L/s, unbound.")
print("Test17Clogged has the same flow and is excluded. Wrong or missing Test17 condition: 0 rows.")
