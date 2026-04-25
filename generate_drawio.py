import xml.etree.ElementTree as ET
from xml.dom import minidom
import os

def create_drawio():
    mxfile = ET.Element('mxfile', host="app.diagrams.net", version="21.6.8", type="device")

    def add_diagram(name, id_name):
        diagram = ET.SubElement(mxfile, 'diagram', id=id_name, name=name)
        mxGraphModel = ET.SubElement(diagram, 'mxGraphModel', dx="1000", dy="1000", grid="1", gridSize="10", guides="1", tooltips="1", connect="1", arrows="1", fold="1", page="1", pageScale="1", pageWidth="827", pageHeight="1169", math="0", shadow="0")
        root = ET.SubElement(mxGraphModel, 'root')
        ET.SubElement(root, 'mxCell', id=f"0_{id_name}")
        ET.SubElement(root, 'mxCell', id=f"1_{id_name}", parent=f"0_{id_name}")
        return root, f"1_{id_name}"

    def add_node(root, parent, id_val, value, style, x, y, w, h):
        cell = ET.SubElement(root, 'mxCell', id=id_val, value=value, style=style, vertex="1", parent=parent)
        ET.SubElement(cell, 'mxGeometry', x=str(x), y=str(y), width=str(w), height=str(h), **{"as": "geometry"})

    def add_edge(root, parent, id_val, value, source, target, style="endArrow=classic;html=1;"):
        cell = ET.SubElement(root, 'mxCell', id=id_val, value=value, style=style, edge="1", parent=parent, source=source, target=target)
        geom = ET.SubElement(cell, 'mxGeometry', relative="1", **{"as": "geometry"})

    # --- 1. DFD ---
    d1, p1 = add_diagram("1. DFD", "d1")
    add_node(d1, p1, "d1-u", "Customer", "ellipse", 50, 150, 90, 60)
    add_node(d1, p1, "d1-a", "Admin", "ellipse", 50, 350, 90, 60)
    add_node(d1, p1, "d1-p1", "1.0 Auth", "rounded=1", 250, 50, 120, 60)
    add_node(d1, p1, "d1-p2", "2.0 Search", "rounded=1", 250, 150, 120, 60)
    add_node(d1, p1, "d1-p3", "3.0 Booking", "rounded=1", 250, 250, 120, 60)
    add_node(d1, p1, "d1-p4", "4.0 Payment", "rounded=1", 250, 350, 120, 60)
    add_node(d1, p1, "d1-db1", "User DB", "shape=cylinder3", 550, 50, 80, 80)
    add_node(d1, p1, "d1-db2", "Vehicle DB", "shape=cylinder3", 550, 150, 80, 80)
    add_node(d1, p1, "d1-db3", "Booking DB", "shape=cylinder3", 550, 250, 80, 80)

    add_edge(d1, p1, "d1-e1", "Credentials", "d1-u", "d1-p1")
    add_edge(d1, p1, "d1-e2", "", "d1-p1", "d1-db1")
    add_edge(d1, p1, "d1-e3", "Query", "d1-u", "d1-p2")
    add_edge(d1, p1, "d1-e4", "", "d1-p2", "d1-db2")
    add_edge(d1, p1, "d1-e5", "Data", "d1-u", "d1-p3")
    add_edge(d1, p1, "d1-e6", "", "d1-p3", "d1-db3")
    add_edge(d1, p1, "d1-e7", "Invoice", "d1-p3", "d1-p4")
    add_edge(d1, p1, "d1-e8", "Reports", "d1-a", "d1-p3")

    # --- 2. Use Case ---
    d2, p2 = add_diagram("2. Use Case", "d2")
    add_node(d2, p2, "d2-c", "Customer", "shape=umlActor", 50, 100, 30, 60)
    add_node(d2, p2, "d2-s", "Staff", "shape=umlActor", 50, 250, 30, 60)
    add_node(d2, p2, "d2-a", "Admin", "shape=umlActor", 50, 400, 30, 60)
    add_node(d2, p2, "d2-syst", "Vehicle Rental System", "shape=rect;verticalAlign=top", 200, 50, 250, 450)
    add_node(d2, p2, "d2-u1", "Browse", "ellipse", 250, 90, 150, 50)
    add_node(d2, p2, "d2-u2", "Book", "ellipse", 250, 160, 150, 50)
    add_node(d2, p2, "d2-u3", "Cancel", "ellipse", 250, 230, 150, 50)
    add_node(d2, p2, "d2-u4", "Returns", "ellipse", 250, 300, 150, 50)
    add_node(d2, p2, "d2-u5", "Manage Fleet", "ellipse", 250, 370, 150, 50)
    add_node(d2, p2, "d2-u6", "Manage Users", "ellipse", 250, 440, 150, 50)

    add_edge(d2, p2, "d2-e1", "", "d2-c", "d2-u1")
    add_edge(d2, p2, "d2-e2", "", "d2-c", "d2-u2")
    add_edge(d2, p2, "d2-e3", "", "d2-c", "d2-u3")
    add_edge(d2, p2, "d2-e4", "", "d2-s", "d2-u4")
    add_edge(d2, p2, "d2-e5", "", "d2-s", "d2-u5")
    add_edge(d2, p2, "d2-e6", "", "d2-a", "d2-u5")
    add_edge(d2, p2, "d2-e7", "", "d2-a", "d2-u6")

    # --- 3. Class Diagram ---
    d3, p3 = add_diagram("3. Class", "d3")
    add_node(d3, p3, "d3-u", "User\n+name\n+email\n+role\n+loyaltyPoints", "shape=rect;align=left;verticalAlign=top", 100, 100, 180, 100)
    add_node(d3, p3, "d3-v", "Vehicle\n+make\n+model\n+pricePerDay\n+status", "shape=rect;align=left;verticalAlign=top", 100, 300, 180, 100)
    add_node(d3, p3, "d3-b", "Booking\n+customerId\n+vehicleId\n+startDate\n+endDate\n+totalPrice", "shape=rect;align=left;verticalAlign=top", 450, 100, 180, 120)
    add_node(d3, p3, "d3-br", "Branch\n+name\n+location", "shape=rect;align=left;verticalAlign=top", 450, 300, 180, 80)

    add_edge(d3, p3, "d3-e1", "1 : * makes", "d3-u", "d3-b", "endArrow=classic;html=1;endFill=1;")
    add_edge(d3, p3, "d3-e2", "1 : * reserved_in", "d3-v", "d3-b", "endArrow=classic;html=1;endFill=1;")
    add_edge(d3, p3, "d3-e3", "1 : * owns", "d3-br", "d3-v", "endArrow=classic;html=1;endFill=1;")

    # --- 4. Object ---
    d4, p4 = add_diagram("4. Object", "d4")
    add_node(d4, p4, "d4-u", "<u>johnDoe : User</u>\nrole='customer'", "shape=rect;html=1", 100, 100, 160, 60)
    add_node(d4, p4, "d4-b", "<u>bookingX : Booking</u>\nstatus='confirmed'", "shape=rect;html=1", 400, 100, 160, 60)
    add_node(d4, p4, "d4-v", "<u>tesla3 : Vehicle</u>\nmodel='Model 3'", "shape=rect;html=1", 400, 250, 160, 60)
    add_edge(d4, p4, "d4-e1", "", "d4-u", "d4-b", "endArrow=none;")
    add_edge(d4, p4, "d4-e2", "", "d4-v", "d4-b", "endArrow=none;")

    # --- 5. Package ---
    d5, p5 = add_diagram("5. Package", "d5")
    add_node(d5, p5, "d5-c", "Client", "shape=folder;align=left;verticalAlign=top;spacingTop=10", 50, 100, 220, 150)
    add_node(d5, p5, "d5-s", "Server", "shape=folder;align=left;verticalAlign=top;spacingTop=10", 350, 100, 220, 250)
    add_node(d5, p5, "d5-c1", "UI Components", "shape=rect", 80, 150, 160, 40)
    add_node(d5, p5, "d5-s1", "Controllers", "shape=rect", 380, 150, 160, 40)
    add_node(d5, p5, "d5-s2", "Models", "shape=rect", 380, 220, 160, 40)
    add_node(d5, p5, "d5-s3", "Routes", "shape=rect", 380, 290, 160, 40)
    add_node(d5, p5, "d5-db", "Database", "shape=folder;align=left;verticalAlign=top;spacingTop=10", 650, 100, 150, 100)
    add_edge(d5, p5, "d5-e1", "calls", "d5-c", "d5-s", "edgeStyle=orthogonalEdgeStyle;dashed=1;endArrow=open;")
    add_edge(d5, p5, "d5-e2", "connects", "d5-s", "d5-db", "edgeStyle=orthogonalEdgeStyle;dashed=1;endArrow=open;")

    # --- 6. Sequence ---
    d6, p6 = add_diagram("6. Sequence", "d6")
    add_node(d6, p6, "d6-u", "Customer", "shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;outlineConnect=0;", 100, 50, 100, 300)
    add_node(d6, p6, "d6-c", "Controller", "shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;outlineConnect=0;", 300, 50, 100, 300)
    add_node(d6, p6, "d6-m", "Model", "shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;outlineConnect=0;", 500, 50, 100, 300)
    add_edge(d6, p6, "d6-e1", "POST /bookings", "d6-u", "d6-c", "html=1;")
    add_edge(d6, p6, "d6-e2", "findById", "d6-c", "d6-m", "html=1;")
    add_edge(d6, p6, "d6-e3", "Return Data", "d6-m", "d6-c", "html=1;dashed=1;")
    add_edge(d6, p6, "d6-e4", "201 Created", "d6-c", "d6-u", "html=1;dashed=1;")

    # --- 7. Collaboration ---
    d7, p7 = add_diagram("7. Collab", "d7")
    add_node(d7, p7, "d7-1", ":Admin", "shape=rect", 100, 200, 120, 50)
    add_node(d7, p7, "d7-2", ":Controller", "shape=rect", 350, 200, 120, 50)
    add_node(d7, p7, "d7-3", ":Model", "shape=rect", 600, 200, 120, 50)
    add_edge(d7, p7, "d7-e1", "1: request()  ->", "d7-1", "d7-2", "endArrow=none;")
    add_edge(d7, p7, "d7-e2", "2: fetch()    ->", "d7-2", "d7-3", "endArrow=none;")

    # --- 8. State-chart ---
    d8, p8 = add_diagram("8. State", "d8")
    add_node(d8, p8, "d8-init", "", "shape=ellipse;fillColor=#000000", 100, 100, 30, 30)
    add_node(d8, p8, "d8-a", "Available", "shape=rect;rounded=1", 250, 85, 120, 60)
    add_node(d8, p8, "d8-r", "Rented", "shape=rect;rounded=1", 550, 85, 120, 60)
    add_node(d8, p8, "d8-m", "Maintenance", "shape=rect;rounded=1", 400, 250, 120, 60)

    add_edge(d8, p8, "d8-e1", "", "d8-init", "d8-a", "endArrow=classic;")
    add_edge(d8, p8, "d8-e2", "booked", "d8-a", "d8-r", "endArrow=classic;edgeStyle=orthogonalEdgeStyle;entryX=0;entryY=0.5")
    add_edge(d8, p8, "d8-e3", "returned", "d8-r", "d8-a", "endArrow=classic;edgeStyle=orthogonalEdgeStyle;entryX=1;entryY=0.2")
    add_edge(d8, p8, "d8-e4", "damage", "d8-r", "d8-m", "endArrow=classic;")
    add_edge(d8, p8, "d8-e5", "fixed", "d8-m", "d8-a", "endArrow=classic;")

    # --- 9. Activity ---
    d9, p9 = add_diagram("9. Activity", "d9")
    add_node(d9, p9, "d9-start", "", "shape=ellipse;fillColor=#000000", 200, 50, 30, 30)
    add_node(d9, p9, "d9-1", "Search", "shape=rect;rounded=1", 165, 130, 100, 40)
    add_node(d9, p9, "d9-2", "Select", "shape=rect;rounded=1", 165, 210, 100, 40)
    add_node(d9, p9, "d9-dec", "Avail?", "shape=rhombus", 180, 290, 70, 70)
    add_node(d9, p9, "d9-3", "Pay", "shape=rect;rounded=1", 165, 400, 100, 40)
    add_node(d9, p9, "d9-end", "", "shape=ellipse;fillColor=#000000;strokeColor=#000000;strokeWidth=4", 192, 500, 45, 45)
    
    add_edge(d9, p9, "d9-e1", "", "d9-start", "d9-1")
    add_edge(d9, p9, "d9-e2", "", "d9-1", "d9-2")
    add_edge(d9, p9, "d9-e3", "", "d9-2", "d9-dec")
    add_edge(d9, p9, "d9-e4", "Yes", "d9-dec", "d9-3")
    add_edge(d9, p9, "d9-e5", "No", "d9-dec", "d9-1")
    add_edge(d9, p9, "d9-e6", "", "d9-3", "d9-end")

    # --- 10. Component ---
    d10, p10 = add_diagram("10. Component", "d10")
    add_node(d10, p10, "d10-1", "Auth Service", "shape=component;align=left;spacingLeft=36", 100, 100, 160, 80)
    add_node(d10, p10, "d10-2", "Pricing Service", "shape=component;align=left;spacingLeft=36", 100, 250, 160, 80)
    add_node(d10, p10, "d10-3", "Booking Controller", "shape=component;align=left;spacingLeft=36", 400, 175, 160, 80)
    add_edge(d10, p10, "d10-e1", "uses", "d10-3", "d10-1", "dashed=1;endArrow=open;")
    add_edge(d10, p10, "d10-e2", "uses", "d10-3", "d10-2", "dashed=1;endArrow=open;")

    # --- 11. Deployment ---
    d11, p11 = add_diagram("11. Deployment", "d11")
    add_node(d11, p11, "d11-1", "<<Node>>\nClient Machine", "shape=cube;size=10;align=center;verticalAlign=top;spacingTop=10", 50, 100, 220, 150)
    add_node(d11, p11, "d11-b", "Browser", "shape=rect", 90, 160, 140, 50)
    add_node(d11, p11, "d11-2", "<<Node>>\nAWS Server", "shape=cube;size=10;align=center;verticalAlign=top;spacingTop=10", 350, 100, 220, 150)
    add_node(d11, p11, "d11-n", "Node.js App", "shape=rect", 390, 160, 140, 50)
    add_node(d11, p11, "d11-3", "<<Node>>\nDatabase Cluster", "shape=cube;size=10;align=center;verticalAlign=top;spacingTop=10", 650, 100, 220, 150)
    
    add_edge(d11, p11, "d11-e1", "HTTPS", "d11-1", "d11-2", "endArrow=classic;")
    add_edge(d11, p11, "d11-e2", "Mongoose", "d11-2", "d11-3", "endArrow=classic;")

    # --- 12. ER ---
    d12, p12 = add_diagram("12. ER", "d12")
    add_node(d12, p12, "d12-u", "USER", "shape=ext;margin=3;double=1;", 100, 100, 100, 50)
    add_node(d12, p12, "d12-b", "BOOKING", "shape=ext;margin=3;double=1;", 350, 100, 100, 50)
    add_node(d12, p12, "d12-v", "VEHICLE", "shape=ext;margin=3;double=1;", 350, 250, 100, 50)
    add_node(d12, p12, "d12-p", "PAYMENT", "shape=ext;margin=3;double=1;", 600, 100, 100, 50)
    
    add_edge(d12, p12, "d12-e1", "1:N", "d12-u", "d12-b", "endArrow=classic;")
    add_edge(d12, p12, "d12-e2", "1:N", "d12-v", "d12-b", "endArrow=classic;")
    add_edge(d12, p12, "d12-e3", "1:1", "d12-b", "d12-p", "endArrow=none;")

    xmlstr = minidom.parseString(ET.tostring(mxfile)).toprettyxml(indent="  ")
    out_file = "d:/software/software_diagrams.drawio"
    with open(out_file, "w", encoding="utf-8") as f:
        f.write(xmlstr)
    print(f"Generated {out_file} successfully.")

create_drawio()
